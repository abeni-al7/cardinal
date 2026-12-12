// A subset of Prometheus relabeling, enough to replay the suggested metric_relabel_configs.

import type { Family, Parsed, Series } from './parse.ts'

export interface Rule {
  action: 'replace' | 'labeldrop' | 'drop' | 'keep'
  source_labels?: string[]
  separator?: string
  regex?: string
  target_label?: string
  replacement?: string
  /** Why the rule is suggested; not part of the Prometheus config. */
  why: string
}

const anchored = (re?: string) => new RegExp(`^(?:${re ?? '(.*)'})$`)

/** Applies rules to one series the way Prometheus does; null when dropped. */
export function relabel(s: Series, rules: Rule[]): Series | null {
  let labels: Record<string, string> = { ...s.labels, __name__: s.name }
  for (const r of rules) {
    const re = anchored(r.regex)
    const value = (r.source_labels ?? []).map((l) => labels[l] ?? '').join(r.separator ?? ';')
    if (r.action === 'drop' && re.test(value)) return null
    if (r.action === 'keep' && !re.test(value)) return null
    if (r.action === 'labeldrop') {
      labels = Object.fromEntries(Object.entries(labels).filter(([k]) => k === '__name__' || !re.test(k)))
    }
    if (r.action === 'replace') {
      const m = re.exec(value)
      if (!m || !r.target_label) continue
      const out = (r.replacement ?? '$1').replace(/\$\{?(\d+)\}?/g, (_, d: string) => m[Number(d)] ?? '')
      if (out === '') delete labels[r.target_label]
      else labels[r.target_label] = out
    }
  }
  const { __name__: name, ...rest } = labels
  return { name: name ?? s.name, labels: rest }
}

/** The page as Prometheus would store it after the rules: dropped series gone, merged series counted once. */
export function applyRules(p: Parsed, rules: Rule[]): Parsed {
  const families: Family[] = []
  for (const f of p.families) {
    const seen = new Set<string>()
    const series: Series[] = []
    for (const s of f.series) {
      const r = relabel(s, rules)
      if (!r) continue
      const k = r.name + JSON.stringify(Object.entries(r.labels).sort(([a], [b]) => (a < b ? -1 : 1)))
      if (seen.has(k)) continue
      seen.add(k)
      series.push(r)
    }
    if (series.length) families.push({ ...f, series })
  }
  return { ...p, families, total: families.reduce((a, f) => a + f.series.length, 0) }
}
