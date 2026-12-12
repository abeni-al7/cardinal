// The Explain prompt: metric and label names, counts, value shapes, the findings numbered so the
// answer can cite them, and the suggested rules. No label value leaves the tab.

import { SHAPE_TEXT, VERDICT_TEXT, fleetTotal, type Report } from '@cardinal/core'

export function buildPrompt(r: Report): string {
  const now = fleetTotal(r.counts.series, r.fleet)
  const after = r.after ? fleetTotal(r.after.series, r.fleet) : undefined
  const lines = [
    'You are helping an engineer understand the cardinality (number of time series) of a Prometheus metrics page.',
    `The page has ${r.counts.series} series in one scrape, from ${r.counts.families.length} metric families. It is scraped from ${r.fleet.targets} targets, so ${now.series} active series${now.cost !== undefined ? `, costing ${now.cost.toFixed(2)} a month at ${r.fleet.price} per thousand` : ''}.`,
    'Largest families (name, type, series; then the labels with the most values):',
  ]
  for (const f of r.counts.families.slice(0, 10)) {
    const labels = f.labels
      .slice(0, 4)
      .map((l) => `${l.name} ${l.values} values${l.unbounded ? ` (${l.unbounded.shape === 'name' ? 'per-user or per-request by name' : SHAPE_TEXT[l.unbounded.shape]})` : ''}`)
      .join(', ')
    lines.push(`- ${f.name}, ${f.type}, ${f.series} series${f.buckets ? `, ${f.buckets} buckets` : ''}${labels ? `; ${labels}` : ''}`)
  }
  lines.push('', `Verdict: ${VERDICT_TEXT[r.verdict].title}.`, 'Findings:')
  r.findings.forEach((x, i) => lines.push(`F${i + 1} (${x.severity}): ${x.title}. ${x.detail}${x.saves ? ` The rules for it save ${x.saves} series per scrape.` : ''}`.replaceAll('`', '')))
  if (after) {
    lines.push('', `Suggested metric_relabel_configs: ${r.rules.map((x) => x.why.replaceAll('`', '')).join(' ')}`)
    lines.push(`With them: ${r.after!.series} series per scrape, ${after.series} across the fleet.`)
  }
  lines.push(
    '',
    'In plain English, under 180 words:',
    '1. Where the series come from and which labels will keep growing, citing findings as [F1], [F2].',
    '2. What the suggested rules change, what is lost by applying them (for example per-customer breakdowns), and the better fix in the instrumentation.',
    'Cite only findings that exist. Do not invent numbers. No headings, no bold.',
  )
  return lines.join('\n')
}

/** Findings the answer cites, split into ones that exist and ones that do not. */
export function citations(text: string, count: number): { known: number[]; unknown: number[] } {
  const seen = new Set<number>()
  for (const m of text.matchAll(/\bF(\d{1,3})\b/g)) seen.add(Number(m[1]))
  const all = [...seen].sort((a, b) => a - b)
  return { known: all.filter((n) => n >= 1 && n <= count), unknown: all.filter((n) => n < 1 || n > count) }
}
