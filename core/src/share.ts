// A shared case is a synthetic page: metric and label names as they are, every label value replaced
// by a placeholder of the same shape, so counts, shapes and suggested rules come out the same and no
// real value leaves the tab.

import type { Fleet, Report } from './report.ts'
import { ID_SEGMENT, shapeOf, STRUCTURAL } from './shapes.ts'

export const SHARE_SERIES_LIMIT = 20_000

export interface SharedCase {
  v: 1
  title: string
  text: string
  fleet: Fleet
}

const hex = (n: number, len: number) => n.toString(16).padStart(len, '0').slice(-len)

/** A stand-in for value number n of a label, keeping its shape. */
export function standIn(value: string, n: number): string {
  switch (shapeOf(value)) {
    case 'uuid':
      return `00000000-0000-4000-8000-${hex(n, 12)}`
    case 'hex':
      return `f${hex(n, 15)}`
    case 'number':
      return String(100000 + n)
    case 'email':
      return `user${n}@example.com`
    case 'ip':
      return `10.${(n >> 16) & 255}.${(n >> 8) & 255}.${n & 255}`
    case 'time':
      return new Date(Date.UTC(2000, 0, 1) + n * 1000).toISOString()
    case 'path-id': {
      let id = 0
      return value
        .split('?')[0]!
        .split('/')
        .map((s, i) => (!s ? s : ID_SEGMENT.test(s) ? String(100000 + n * 8 + id++) : `p${i}`))
        .join('/')
    }
    default:
      return `v${n}`
  }
}

const esc = (v: string) => v.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n')

export function toShared(r: Report, title: string): SharedCase | string {
  if (r.counts.series > SHARE_SERIES_LIMIT) return `Pages over ${SHARE_SERIES_LIMIT.toLocaleString('en-GB')} series cannot be shared yet`
  const odd = r.parsed.families.find((f) => !/^[a-zA-Z_:][a-zA-Z0-9_:]*$/.test(f.name) || f.series.some((s) => !/^[a-zA-Z_:][a-zA-Z0-9_:]*$/.test(s.name)))
  if (odd) return `Metric names outside the classic form (${odd.name}) cannot be shared yet`
  const lines: string[] = []
  for (const f of r.parsed.families) {
    // One numbering per family and label, so distinct values stay distinct.
    const maps = new Map<string, Map<string, string>>()
    const stand = (label: string, v: string) => {
      if (STRUCTURAL.has(label)) return v
      let m = maps.get(label)
      if (!m) maps.set(label, (m = new Map()))
      let s = m.get(v)
      if (s === undefined) m.set(v, (s = standIn(v, m.size + 1)))
      return s
    }
    lines.push(`# TYPE ${f.name} ${f.type === 'untyped' ? 'untyped' : f.type}`)
    for (const s of f.series) {
      const labels = Object.entries(s.labels)
        .map(([k, v]) => `${k}="${esc(stand(k, v))}"`)
        .join(',')
      lines.push(`${s.name}${labels ? `{${labels}}` : ''} 0`)
    }
  }
  return { v: 1, title: title.trim().slice(0, 120), text: lines.join('\n') + '\n', fleet: r.fleet }
}

export function checkShared(x: unknown): SharedCase {
  if (!x || typeof x !== 'object') throw new Error('not an object')
  const c = x as Record<string, unknown>
  const fleet = c.fleet as Record<string, unknown> | undefined
  if (c.v !== 1 || typeof c.title !== 'string' || typeof c.text !== 'string' || !fleet || typeof fleet.targets !== 'number') throw new Error('missing fields')
  if (fleet.price !== undefined && typeof fleet.price !== 'number') throw new Error('price is not a number')
  if (c.text.length > 2_000_000 || c.title.length > 120) throw new Error('too large')
  return { v: 1, title: c.title, text: c.text, fleet: { targets: fleet.targets, ...(typeof fleet.price === 'number' ? { price: fleet.price } : {}) } }
}
