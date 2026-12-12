// One analysis: the page counted, the findings, and the same page replayed through the suggested rules.

import { count, type Counts } from './count.ts'
import { findings, SEVERITY_ORDER, type Finding, type Severity } from './findings.ts'
import { parse, type Parsed } from './parse.ts'
import { applyRules, type Rule } from './relabel.ts'

export interface Fleet {
  /** Targets that expose this page: pods or instances. */
  targets: number
  /** Price per thousand active series per month, when the reader sets one. */
  price?: number
}

export interface Report {
  parsed: Parsed
  counts: Counts
  findings: Finding[]
  rules: Rule[]
  after?: Counts
  fleet: Fleet
  verdict: Verdict
}

export type Verdict = 'empty' | 'unbounded' | 'heavy' | 'waste' | 'fine'

export const TARGET_LIMIT = 100_000

export function analyze(input: { text: string; fleet?: Partial<Fleet> }): Report {
  const fleet: Fleet = {
    targets: Math.min(TARGET_LIMIT, Math.max(1, Math.round(input.fleet?.targets ?? 1))),
    ...(input.fleet?.price !== undefined && input.fleet.price >= 0 ? { price: input.fleet.price } : {}),
  }
  const parsed = parse(input.text)
  const counts = count(parsed)
  const index = new Map<string, Map<string, Set<string>>>()
  for (const f of parsed.families) {
    const byLabel = new Map<string, Set<string>>()
    for (const s of f.series) for (const [k, v] of Object.entries(s.labels)) (byLabel.get(k) ?? byLabel.set(k, new Set()).get(k)!).add(v)
    index.set(f.name, byLabel)
  }
  const found = findings({ counts, values: (family, label) => [...(index.get(family)?.get(label) ?? [])] })
  const rules = found.flatMap((f) => f.rules)

  let after: Counts | undefined
  if (rules.length) {
    // What each finding saves on its own, then all rules together.
    for (const f of found) {
      if (!f.rules.length) continue
      f.saves = counts.series - count(applyRules(parsed, f.rules)).series
    }
    after = count(applyRules(parsed, rules))
  }
  return { parsed, counts, findings: found, rules, after, fleet, verdict: verdictOf(counts, found) }
}

function verdictOf(counts: Counts, found: Finding[]): Verdict {
  if (!counts.series) return 'empty'
  const worst: Severity | undefined = found.map((f) => f.severity).sort((a, b) => SEVERITY_ORDER.indexOf(a) - SEVERITY_ORDER.indexOf(b))[0]
  return worst && worst !== 'note' ? worst : 'fine'
}

/** Series across the fleet, and the monthly cost when a price is set. */
export function fleetTotal(series: number, fleet: Fleet): { series: number; cost?: number } {
  const total = series * fleet.targets
  return { series: total, ...(fleet.price !== undefined ? { cost: (total / 1000) * fleet.price } : {}) }
}

/** Rules as YAML for a scrape config's metric_relabel_configs. */
export function rulesYaml(rules: Rule[]): string {
  if (!rules.length) return ''
  const q = (s: string) => `'${s.replace(/'/g, "''")}'`
  const lines = ['metric_relabel_configs:']
  for (const r of rules) {
    lines.push(`  # ${r.why.replace(/`/g, '')}`)
    lines.push(`  - action: ${r.action}`)
    if (r.source_labels) lines.push(`    source_labels: [${r.source_labels.join(', ')}]`)
    if (r.separator && r.separator !== ';') lines.push(`    separator: ${q(r.separator)}`)
    if (r.regex !== undefined) lines.push(`    regex: ${q(r.regex)}`)
    if (r.target_label) lines.push(`    target_label: ${r.target_label}`)
    if (r.replacement !== undefined) lines.push(`    replacement: ${q(r.replacement)}`)
  }
  return lines.join('\n') + '\n'
}
