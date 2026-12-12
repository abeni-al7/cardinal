#!/usr/bin/env node
// cardinal check <file|-> [--targets n] [--price usd-per-1k] [--format text|markdown|json] [--fail-on unbounded|heavy|waste|never]

import { readFileSync } from 'node:fs'
import { analyze, fleetTotal, SEVERITY_ORDER, textReport, type Severity } from './index.ts'

const USAGE = 'usage: cardinal check <file|-> [--targets n] [--price usd-per-1k-series] [--format text|markdown|json] [--fail-on unbounded|heavy|waste|never]'

function main(argv: string[]): number {
  const [cmd, file, ...rest] = argv
  if (cmd !== 'check' || !file) {
    console.error(USAGE)
    return 2
  }
  const opts: Record<string, string> = {}
  for (let i = 0; i < rest.length; i += 2) {
    const k = rest[i]
    const v = rest[i + 1]
    if (!k?.startsWith('--') || v === undefined) {
      console.error(USAGE)
      return 2
    }
    opts[k.slice(2)] = v
  }
  const failOn = (opts['fail-on'] ?? 'unbounded') as Severity | 'never'
  if (failOn !== 'never' && !SEVERITY_ORDER.includes(failOn)) {
    console.error(`--fail-on must be one of ${SEVERITY_ORDER.join(', ')} or never`)
    return 2
  }
  const targets = opts.targets ? Number(opts.targets) : 1
  const price = opts.price ? Number(opts.price) : undefined
  if (!Number.isFinite(targets) || targets < 1 || (price !== undefined && !(price >= 0))) {
    console.error('--targets must be 1 or more and --price 0 or more')
    return 2
  }
  const text = readFileSync(file === '-' ? 0 : file, 'utf8')
  const r = analyze({ text, fleet: { targets, price } })
  if (opts.format === 'json') {
    const now = fleetTotal(r.counts.series, r.fleet)
    console.log(JSON.stringify({ verdict: r.verdict, series: r.counts.series, fleet: now, after: r.after?.series, findings: r.findings.map(({ rules: _r, ...f }) => f), rules: r.rules }, null, 2))
  } else process.stdout.write(textReport(r, opts.format === 'markdown'))
  if (r.verdict === 'empty') return 2
  if (failOn === 'never') return 0
  const limit = SEVERITY_ORDER.indexOf(failOn)
  return r.findings.some((f) => SEVERITY_ORDER.indexOf(f.severity) <= limit) ? 1 : 0
}

process.exitCode = main(process.argv.slice(2))
