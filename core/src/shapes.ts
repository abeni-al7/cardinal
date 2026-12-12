// What a label value looks like, and whether a label's values will keep growing.

export type Shape = 'uuid' | 'hex' | 'number' | 'email' | 'ip' | 'path-id' | 'time' | 'plain'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const HEX = /^(?:0x)?[0-9a-f]{12,}$/i
const NUMBER = /^\d{5,}$/
const EMAIL = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i
const IPV4 = /^\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?$/
const IPV6 = /^\[?[0-9a-f]{0,4}(?::[0-9a-f]{0,4}){2,7}\]?(?::\d+)?$/i
const TIME = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/
/** A path segment that is an identifier rather than a route name. */
export const ID_SEGMENT = /^(?:\d+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{12,}|[A-Za-z0-9_-]{20,})$/i

export function shapeOf(v: string): Shape {
  if (UUID.test(v)) return 'uuid'
  if (EMAIL.test(v)) return 'email'
  if (IPV4.test(v) || (v.includes(':') && IPV6.test(v))) return 'ip'
  if (TIME.test(v)) return 'time'
  if (NUMBER.test(v)) return 'number'
  if (HEX.test(v)) return 'hex'
  if (v.startsWith('/') && v.split(/[/?]/).some((s) => s && ID_SEGMENT.test(s))) return 'path-id'
  return 'plain'
}

export const SHAPE_TEXT: Record<Shape, string> = {
  uuid: 'UUIDs',
  hex: 'hex IDs',
  number: 'numeric IDs',
  email: 'email addresses',
  ip: 'IP addresses',
  'path-id': 'URL paths with IDs in them',
  time: 'timestamps',
  plain: 'plain values',
}

/** Label names that hold a per-user or per-request value whatever its shape. */
const UNBOUNDED_NAMES = /^(?:user(?:_?id|name)?|uid|customer(?:_?id)?|account(?:_?id)?|session(?:_?id)?|request(?:_?id)?|trace(?:_?id)?|span(?:_?id)?|correlation(?:_?id)?|email|ip|client_ip|remote_addr|order(?:_?id)?|token|url|uri|full_path|raw_path)$/i

/** Labels that structure a family and are expected to vary. */
export const STRUCTURAL = new Set(['le', 'quantile'])

/** The shape that makes a label unbounded, or null when its values look bounded. */
export function unboundedBy(name: string, values: Iterable<string>): { shape: Shape | 'name'; share: number } | null {
  if (STRUCTURAL.has(name)) return null
  const counts = new Map<Shape, number>()
  let n = 0
  for (const v of values) {
    n++
    const s = shapeOf(v)
    counts.set(s, (counts.get(s) ?? 0) + 1)
  }
  if (!n) return null
  let best: Shape = 'plain'
  let bestN = 0
  for (const [s, c] of counts) if (s !== 'plain' && c > bestN) [best, bestN] = [s, c]
  // A few ID-shaped values among many plain ones are not enough; a label name like user_id is.
  if (bestN >= 3 && bestN / n >= 0.2) return { shape: best, share: bestN / n }
  // By name alone only once there are enough values to be more than a fixed set.
  if (UNBOUNDED_NAMES.test(name) && n >= 10) return { shape: 'name', share: 1 }
  return null
}
