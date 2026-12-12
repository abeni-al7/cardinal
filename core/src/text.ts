// The report as plain text or markdown, for the CLI and for CI comments.

import { compact, money, plural, thousands } from './format.ts'
import { fleetTotal, rulesYaml, type Report, type Verdict } from './report.ts'

export const VERDICT_TEXT: Record<Verdict, { title: string; line: string }> = {
  empty: { title: 'No series to count', line: 'Paste the output of a /metrics endpoint.' },
  unbounded: { title: 'This page will keep growing', line: 'Some labels carry IDs, so the series count rises with traffic, not with your code.' },
  heavy: { title: 'A few metrics make most of the series', line: 'The count is stable, but a handful of label combinations dominate it.' },
  waste: { title: 'Some series are never read', line: 'Nothing grows without bound; a few series can go for free.' },
  fine: { title: 'The labels are bounded', line: 'Nothing grows with traffic and nothing obvious is wasted.' },
}

const strip = (s: string) => s.replace(/`/g, '')

export function textReport(r: Report, markdown = false): string {
  const out: string[] = []
  const v = VERDICT_TEXT[r.verdict]
  const now = fleetTotal(r.counts.series, r.fleet)
  const after = r.after ? fleetTotal(r.after.series, r.fleet) : undefined
  const h = (s: string) => (markdown ? `### ${s}` : s)
  out.push(markdown ? `## ${v.title}` : v.title.toUpperCase(), v.line, '')
  out.push(
    `${plural(r.counts.series, 'series', 'series')} per scrape × ${plural(r.fleet.targets, 'target')} = ${thousands(now.series)} active series${now.cost !== undefined ? ` (${money(now.cost)} a month)` : ''}.`,
  )
  if (after) out.push(`With the suggested rules: ${thousands(after.series)}${after.cost !== undefined ? ` (${money(after.cost)} a month)` : ''}, ${compact(now.series - after.series)} fewer.`)
  out.push('', h('Largest metrics'))
  for (const f of r.counts.families.slice(0, 8)) {
    const top = f.labels[0]
    out.push(`${markdown ? '- ' : '  '}${f.name}: ${thousands(f.series)}${top && top.values > 1 ? ` (most values: ${top.name}, ${thousands(top.values)})` : ''}`)
  }
  if (r.findings.length) {
    out.push('', h('Findings'))
    r.findings.forEach((f, i) => {
      out.push(`${markdown ? `${i + 1}. **` : `${i + 1}. [${f.severity}] `}${strip(f.title)}${markdown ? `** (${f.severity})` : ''}`)
      out.push(`${markdown ? '   ' : '   '}${strip(f.detail)}`)
      if (f.saves) out.push(`   The rules save ${thousands(f.saves)} series per scrape.`)
      out.push(`   Fix: ${strip(f.fix)}`)
    })
  }
  if (r.rules.length) {
    out.push('', h('Suggested relabel rules'))
    out.push(markdown ? '```yaml' : '', rulesYaml(r.rules).trimEnd(), markdown ? '```' : '')
  }
  for (const p of r.parsed.problems.slice(0, 5)) out.push(`Line ${p.line}: ${p.message}`)
  return out.filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n').trimEnd() + '\n'
}
