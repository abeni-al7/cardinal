// Reads a Prometheus text exposition or an OpenMetrics page into metric families and series.

export const INPUT_LIMIT = 8_000_000
export const SERIES_LIMIT = 400_000

export type MetricType = 'counter' | 'gauge' | 'histogram' | 'summary' | 'gaugehistogram' | 'info' | 'stateset' | 'untyped'

export interface Series {
  /** The sample's own name: a family name, or one with a suffix such as _bucket. */
  name: string
  labels: Record<string, string>
}

export interface Family {
  name: string
  type: MetricType
  help?: string
  unit?: string
  /** Line of the first mention, for the reader. */
  line: number
  series: Series[]
}

export interface Problem {
  line: number
  message: string
}

export interface Parsed {
  families: Family[]
  problems: Problem[]
  format: 'prometheus' | 'openmetrics'
  /** Series in the page; more than SERIES_LIMIT are counted but not kept. */
  total: number
  truncated: boolean
}

const SUFFIXES: Record<string, string[]> = {
  counter: ['_total', '_created'],
  histogram: ['_bucket', '_sum', '_count', '_created'],
  gaugehistogram: ['_bucket', '_gsum', '_gcount'],
  summary: ['_sum', '_count', '_created'],
  info: ['_info'],
}

const TYPES = new Set(['counter', 'gauge', 'histogram', 'summary', 'gaugehistogram', 'info', 'stateset', 'untyped', 'unknown'])

function unescape(s: string): string {
  return s.replace(/\\(.)/g, (_, c: string) => (c === 'n' ? '\n' : c))
}

/** Parses `{a="1",b="x\"y"}` starting at i; returns labels, an optional quoted name, and the index after `}`. */
function readLabels(line: string, i: number): { labels: Record<string, string>; name?: string; end: number } | string {
  const labels: Record<string, string> = {}
  let name: string | undefined
  i++ // past {
  for (;;) {
    while (line[i] === ' ' || line[i] === ',') i++
    if (line[i] === '}') return { labels, name, end: i + 1 }
    if (i >= line.length) return 'a label set is not closed'
    let key: string
    if (line[i] === '"') {
      const q = readQuoted(line, i)
      if (typeof q === 'string') return q
      key = q.value
      i = q.end
      while (line[i] === ' ') i++
      if (line[i] !== '=') {
        // Prometheus 3 puts a quoted metric name inside the braces.
        name = key
        continue
      }
    } else {
      const m = /^[a-zA-Z_][a-zA-Z0-9_]*/.exec(line.slice(i))
      if (!m) return `a label name is malformed near “${line.slice(i, i + 20)}”`
      key = m[0]
      i += key.length
      while (line[i] === ' ') i++
      if (line[i] !== '=') return `label ${key} has no value`
    }
    i++
    while (line[i] === ' ') i++
    if (line[i] !== '"') return `label ${key} has an unquoted value`
    const v = readQuoted(line, i)
    if (typeof v === 'string') return v
    labels[key] = v.value
    i = v.end
  }
}

function readQuoted(line: string, i: number): { value: string; end: number } | string {
  let j = i + 1
  while (j < line.length && line[j] !== '"') j += line[j] === '\\' ? 2 : 1
  if (j >= line.length) return 'a quoted value is not closed'
  return { value: unescape(line.slice(i + 1, j)), end: j + 1 }
}

export function parse(text: string): Parsed {
  const problems: Problem[] = []
  const families = new Map<string, Family>()
  const declared = new Map<string, MetricType>()
  const seen = new Set<string>()
  let format: Parsed['format'] = 'prometheus'
  let total = 0
  let truncated = false
  if (text.length > INPUT_LIMIT) {
    return { families: [], problems: [{ line: 1, message: `The page is over ${INPUT_LIMIT / 1_000_000} MB` }], format, total: 0, truncated: false }
  }

  const family = (name: string, line: number, type?: MetricType) => {
    let f = families.get(name)
    if (!f) {
      f = { name, type: type ?? declared.get(name) ?? 'untyped', line, series: [] }
      families.set(name, f)
    }
    return f
  }

  /** The family a sample belongs to: its own name, or a declared base when the suffix fits the type. */
  const familyOf = (name: string): string => {
    if (declared.has(name)) return name
    for (const [type, suffixes] of Object.entries(SUFFIXES)) {
      for (const s of suffixes) {
        if (!name.endsWith(s)) continue
        const base = name.slice(0, -s.length)
        if (declared.get(base) === type) return base
      }
    }
    return name
  }

  const lines = text.split('\n')
  for (let n = 0; n < lines.length; n++) {
    const raw = lines[n]!.replace(/\r$/, '')
    const line = raw.trim()
    if (!line) continue
    if (line.startsWith('#')) {
      const m = /^#\s*(HELP|TYPE|UNIT|EOF)\b\s*(\S*)\s*(.*)$/.exec(line)
      if (!m) continue
      if (m[1] === 'EOF') {
        format = 'openmetrics'
        break
      }
      const name = m[2]!.replace(/^"(.*)"$/, '$1')
      if (m[1] === 'TYPE') {
        const t = m[3]!.trim().toLowerCase()
        if (!TYPES.has(t)) {
          problems.push({ line: n + 1, message: `unknown type “${t}” for ${name}` })
          continue
        }
        const type = (t === 'unknown' ? 'untyped' : t) as MetricType
        declared.set(name, type)
        family(name, n + 1, type).type = type
      } else if (m[1] === 'HELP') family(name, n + 1).help = unescape(m[3]!).slice(0, 300)
      else if (m[1] === 'UNIT') {
        format = 'openmetrics'
        family(name, n + 1).unit = m[3]!.trim()
      }
      continue
    }

    // name{labels} value [timestamp] [# exemplar]
    let i = 0
    let name = ''
    if (line[0] !== '{') {
      const m = /^[a-zA-Z_:][a-zA-Z0-9_:]*/.exec(line)
      if (!m) {
        if (problems.length < 50) problems.push({ line: n + 1, message: `not a sample: “${line.slice(0, 40)}”` })
        continue
      }
      name = m[0]
      i = name.length
    }
    let labels: Record<string, string> = {}
    if (line[i] === '{') {
      const r = readLabels(line, i)
      if (typeof r === 'string') {
        if (problems.length < 50) problems.push({ line: n + 1, message: r })
        continue
      }
      labels = r.labels
      if (r.name) name = r.name
      i = r.end
    }
    if (!name) {
      if (problems.length < 50) problems.push({ line: n + 1, message: 'a sample has no metric name' })
      continue
    }
    const value = line.slice(i).trim().split(/\s+/)[0]
    if (!value || !/^[-+]?(?:\d|\.\d|Inf|NaN|inf|nan)/.test(value)) {
      if (problems.length < 50) problems.push({ line: n + 1, message: `${name} has no value` })
      continue
    }

    const key = name + JSON.stringify(Object.entries(labels).sort(([a], [b]) => (a < b ? -1 : 1)))
    if (seen.has(key)) continue
    seen.add(key)
    total++
    if (total > SERIES_LIMIT) {
      truncated = true
      continue
    }
    family(familyOf(name), n + 1).series.push({ name, labels })
  }
  if (truncated) problems.push({ line: 1, message: `Only the first ${SERIES_LIMIT.toLocaleString('en-GB')} series are analysed` })
  const out = [...families.values()].filter((f) => f.series.length > 0)
  if (!out.length && text.trim() && !problems.length) problems.push({ line: 1, message: 'No samples found. Paste the output of /metrics' })
  return { families: out, problems, format, total, truncated }
}
