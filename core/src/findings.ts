// What makes the series count high, worst first, each with the relabel rules that fix it.

import type { Counts, FamilyStat, LabelStat } from './count.ts'
import type { Rule } from './relabel.ts'
import { ID_SEGMENT, SHAPE_TEXT, shapeOf } from './shapes.ts'
import { plural, thousands } from './format.ts'

export type Severity = 'unbounded' | 'heavy' | 'waste' | 'note'
export const SEVERITY_ORDER: Severity[] = ['unbounded', 'heavy', 'waste', 'note']

export interface Finding {
  id: string
  severity: Severity
  title: string
  detail: string
  family?: string
  label?: string
  /** Series in one scrape that the rules would remove. */
  saves: number
  rules: Rule[]
  fix: string
}

/** Matches a family's own name and the sample names its type adds. */
export const familyRegex = (f: FamilyStat) => {
  const esc = f.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const suffixes = f.type === 'histogram' ? '_bucket|_sum|_count|_created' : f.type === 'summary' ? '_sum|_count|_created' : f.type === 'counter' ? '_total|_created' : ''
  return suffixes ? `${esc}(?:${suffixes})?` : esc
}

const ID_PART = '[0-9]+|[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}|[0-9a-fA-F]{12,}'

/** Rules that rewrite each ID segment of a path to `:id`, one segment per rule, as Prometheus regexes match whole values. */
function pathRules(f: FamilyStat, l: LabelStat, values: string[]): Rule[] {
  const most = Math.min(4, Math.max(1, ...values.map((v) => v.split(/[/?]/).filter((s) => s && ID_SEGMENT.test(s) && new RegExp(`^(?:${ID_PART})$`).test(s)).length)))
  return Array.from({ length: most }, (_, i) => ({
    action: 'replace' as const,
    source_labels: ['__name__', l.name],
    separator: ';',
    regex: `(${familyRegex(f)};.*/)(?:${ID_PART})(/.*)?`.replace(/^\(/, '(?:').replace(';.*/)', ';)(.*/)'),
    target_label: l.name,
    replacement: '${1}:id${2}',
    why: i === 0 ? `Replace IDs in \`${l.name}\` with \`:id\`, so each route counts once.` : 'The same, for the next ID in the path.',
  }))
}

export interface FindingInput {
  counts: Counts
  /** Label values per family and label, for the rules that need them. */
  values: (family: string, label: string) => string[]
}

export function findings({ counts, values }: FindingInput): Finding[] {
  const out: Finding[] = []
  const total = counts.series

  for (const f of counts.families) {
    for (const l of f.labels) {
      if (!l.unbounded || l.removes === 0) continue
      const vs = values(f.name, l.name)
      const shape = l.unbounded.shape
      const what = shape === 'name' ? `a per-user or per-request value (${plural(l.values, 'distinct value')})` : `${SHAPE_TEXT[shape]} (${plural(l.values, 'distinct value')})`
      const isPath = shape === 'path-id'
      const rules: Rule[] = isPath
        ? pathRules(f, l, vs)
        : [
            {
              action: 'replace',
              source_labels: ['__name__'],
              regex: familyRegex(f),
              target_label: l.name,
              replacement: '',
              why: `Remove \`${l.name}\` from \`${f.name}\` only.`,
            },
          ]
      out.push({
        id: `unbounded:${f.name}:${l.name}`,
        severity: 'unbounded',
        title: `\`${l.name}\` on \`${f.name}\` holds ${isPath ? 'IDs inside paths' : shape === 'name' ? 'a value per user or request' : SHAPE_TEXT[shape]}`,
        detail: `\`${l.name}\` carries ${what}, so \`${f.name}\` grows with traffic rather than with your code. It makes ${thousands(l.removes)} of the family's ${thousands(f.series)} series, and every new value adds ${f.buckets ? `${f.buckets + 2} more (one per bucket, plus sum and count)` : `about ${plural(Math.max(1, Math.round(f.series / l.values)), 'more series', 'more series')}`}.`,
        family: f.name,
        label: l.name,
        saves: 0,
        rules,
        fix: isPath
          ? `Record the route template (\`/orders/:id\`) instead of the raw path in the instrumentation; until then, rewrite IDs at scrape time.`
          : `Stop recording \`${l.name}\` on this metric; put per-${l.name.replace(/_?id$/, '') || 'request'} detail in logs or traces, which are built for it.`,
      })
    }
  }

  for (const f of counts.families) {
    if (f.type !== 'histogram' || f.buckets < 12) continue
    const perBucketSet = f.series / (f.buckets + 3)
    if (f.series < 200 || f.series / Math.max(total, 1) < 0.05) continue
    const le = values(f.name, 'le')
      .filter((v) => v !== '+Inf')
      .sort((a, b) => Number(a) - Number(b))
    // Keep every other bucket, and always +Inf.
    const dropped = le.filter((_, i) => i % 2 === 1)
    out.push({
      id: `buckets:${f.name}`,
      severity: 'heavy',
      title: `\`${f.name}\` has ${f.buckets} buckets for every label combination`,
      detail: `Each of its ${thousands(Math.round(perBucketSet))} label combinations is stored ${f.buckets + 2} times (one series per bucket, plus sum and count). It is ${Math.round((f.series / total) * 100)}% of the page.`,
      family: f.name,
      saves: 0,
      rules: dropped.length
        ? [
            {
              action: 'drop',
              source_labels: ['__name__', 'le'],
              separator: ';',
              regex: `${f.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}_bucket;(?:${dropped.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
              why: `Keep every other bucket of \`${f.name}\` (${le.length - dropped.length} of ${le.length}, and +Inf).`,
            },
          ]
        : [],
      fix: 'Keep the buckets that bracket your latency targets. Quantiles stay computable from the ones left, a little less precisely between them. A native histogram stores the whole distribution in one series.',
    })
  }

  for (const f of counts.families) {
    // Only pages big enough for the share to matter.
    if (f.series < 1000 || f.series / Math.max(total, 1) < 0.3) continue
    if (out.some((x) => x.family === f.name)) continue
    const top = f.labels[0]
    if (!top || top.removes === 0) continue
    out.push({
      id: `heavy:${f.name}`,
      severity: 'heavy',
      title: `\`${f.name}\` is ${Math.round((f.series / total) * 100)}% of the page`,
      detail: `${thousands(f.series)} series; \`${top.name}\` has the most values (${thousands(top.values)}) and accounts for ${thousands(top.removes)} of them.`,
      family: f.name,
      label: top.name,
      saves: 0,
      rules: [],
      fix: `Check whether every \`${top.name}\` value is charted or alerted on. If not, aggregate it away in the code or drop the label at scrape time.`,
    })
  }

  const created = counts.families.reduce((a, f) => a + f.created, 0)
  if (created > 0) {
    out.push({
      id: 'created',
      severity: 'waste',
      title: `${thousands(created)} \`_created\` series`,
      detail: 'OpenMetrics adds a `_created` series with the start time of every counter, histogram and summary. Prometheus 2.x stores them as ordinary series; most dashboards never read them.',
      saves: 0,
      rules: [{ action: 'drop', source_labels: ['__name__'], regex: '.+_created', why: 'Drop the `_created` series.' }],
      fix: 'Drop them at scrape time, or turn on created-timestamp ingestion so Prometheus reads them without storing a series.',
    })
  }

  for (const f of counts.families) {
    const single = f.labels.filter((l) => l.values === 1 && f.series > 1 && !counts.constant.some((c) => c.name === l.name))
    if (!single.length || f.series < 50) continue
    out.push({
      id: `constant:${f.name}`,
      severity: 'note',
      title: `\`${f.name}\` has ${plural(single.length, 'label')} that never change`,
      detail: `${single.map((l) => `\`${l.name}\``).join(', ')} ${single.length === 1 ? 'has' : 'have'} one value on every series. They add no series now, but they make every query and every stored sample larger.`,
      family: f.name,
      saves: 0,
      rules: [],
      fix: 'Move fixed facts such as version or region into an info metric that is joined in queries.',
    })
  }

  if (counts.constant.length) {
    out.push({
      id: 'target-labels',
      severity: 'note',
      title: `Every series carries ${counts.constant.map((c) => `\`${c.name}\``).join(', ')}`,
      detail: `The app sets ${plural(counts.constant.length, 'label')} on every metric that Prometheus can add itself from service discovery. If they clash with target labels, Prometheus renames them \`exported_${counts.constant[0]!.name}\`.`,
      saves: 0,
      rules: [],
      fix: 'Leave identity labels to service discovery and drop them from the app.',
    })
  }

  const bare = counts.families.filter((f) => f.type === 'untyped' && !f.help)
  if (bare.length) {
    out.push({
      id: 'untyped',
      severity: 'note',
      title: `${plural(bare.length, 'family has', 'families have')} no TYPE or HELP`,
      detail: `${bare.slice(0, 4).map((f) => `\`${f.name}\``).join(', ')}${bare.length > 4 ? ` and ${bare.length - 4} more` : ''}. Without TYPE, Prometheus cannot tell a counter from a gauge, and \`rate()\` will not warn about misuse.`,
      saves: 0,
      rules: [],
      fix: 'Register them through the client library, which writes HELP and TYPE.',
    })
  }

  return out.sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity))
}

export { shapeOf }
