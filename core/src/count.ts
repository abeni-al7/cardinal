// Series counts per family and per label, and how much each label multiplies its family.

import type { Family, Parsed, Series } from './parse.ts'
import { STRUCTURAL, unboundedBy, type Shape } from './shapes.ts'

export interface LabelStat {
  name: string
  /** Distinct values in this family. */
  values: number
  /** Series that would merge if this label were removed: its share of the family's count. */
  removes: number
  /** A few example values, shapes shown rather than raw where they look like IDs. */
  examples: string[]
  unbounded?: { shape: Shape | 'name'; share: number }
}

export interface FamilyStat {
  name: string
  type: Family['type']
  help?: string
  series: number
  /** Histogram buckets (distinct `le`), when it has them. */
  buckets: number
  /** `_created` series in this family. */
  created: number
  labels: LabelStat[]
}

export interface Counts {
  families: FamilyStat[]
  /** Series in one scrape of the page. */
  series: number
  /** Labels present on every series of every family with one value: likely target labels. */
  constant: { name: string; value: string }[]
}

const key = (s: Series, drop?: string) => {
  let k = s.name
  for (const name of Object.keys(s.labels).sort()) if (name !== drop) k += `\u0000${name}\u0001${s.labels[name]}`
  return k
}

export function countFamily(f: Family): FamilyStat {
  const names = new Set<string>()
  for (const s of f.series) for (const n of Object.keys(s.labels)) names.add(n)
  const labels: LabelStat[] = []
  for (const name of names) {
    const values = new Set<string>()
    const merged = new Set<string>()
    for (const s of f.series) {
      const v = s.labels[name]
      if (v !== undefined) values.add(v)
      merged.add(key(s, name))
    }
    const unbounded = unboundedBy(name, values)
    labels.push({
      name,
      values: values.size,
      removes: f.series.length - merged.size,
      examples: [...values].slice(0, 4).map((v) => (v.length > 60 ? `${v.slice(0, 57)}…` : v)),
      ...(unbounded ? { unbounded } : {}),
    })
  }
  labels.sort((a, b) => b.removes - a.removes || b.values - a.values)
  const le = new Set(f.series.filter((s) => s.labels.le !== undefined).map((s) => s.labels.le))
  return {
    name: f.name,
    type: f.type,
    help: f.help,
    series: f.series.length,
    buckets: le.size,
    created: f.series.filter((s) => s.name.endsWith('_created')).length,
    labels,
  }
}

export function count(p: Parsed): Counts {
  const families = p.families.map(countFamily).sort((a, b) => b.series - a.series)
  const series = families.reduce((a, f) => a + f.series, 0)
  // A label with one value everywhere is a target label set in the app; Prometheus usually adds those itself.
  const constant: Counts['constant'] = []
  if (p.families.length >= 3) {
    const first = p.families[0]!.series[0]
    for (const [name, value] of Object.entries(first?.labels ?? {})) {
      if (STRUCTURAL.has(name)) continue
      if (p.families.every((f) => f.series.every((s) => s.labels[name] === value))) constant.push({ name, value })
    }
  }
  return { families, series, constant }
}
