import { Check, Copy } from 'lucide-react'
import { fleetTotal, money, rulesYaml, thousands, type Report } from '@cardinal/core'
import { useCopied } from './useCopied.ts'

export function RulesPanel({ report, onShow }: { report: Report; onShow: () => void }) {
  const { copied, copy } = useCopied()
  if (!report.after) {
    return (
      <section className="panel rules" aria-labelledby="rules-h">
        <h2 id="rules-h" className="panel-title">
          Relabel rules
        </h2>
        <p className="empty">No rule to suggest: nothing on this page can be dropped without losing something a dashboard is likely to read.</p>
      </section>
    )
  }
  const yaml = rulesYaml(report.rules)
  const now = fleetTotal(report.counts.series, report.fleet)
  const after = fleetTotal(report.after.series, report.fleet)
  const rows: [string, string, string][] = [
    ['Series in one scrape', thousands(report.counts.series), thousands(report.after.series)],
    [`Across ${thousands(report.fleet.targets)} targets`, thousands(now.series), thousands(after.series)],
    ['Metric families', thousands(report.counts.families.length), thousands(report.after.families.length)],
  ]
  if (now.cost !== undefined) rows.push(['A month', money(now.cost), money(after.cost!)])
  return (
    <section className="panel rules" aria-labelledby="rules-h">
      <h2 id="rules-h" className="panel-title">
        Relabel rules
      </h2>
      <p className="fix-lead">These go under the scrape job in prometheus.yml. Each one is replayed on the page above; the cabinet shows the result under After the rules.</p>
      <div className="patch">
        <div className="patch-head">
          <code className="mono">metric_relabel_configs</code> for the job that scrapes this page
        </div>
        <pre className="mono">{yaml}</pre>
      </div>
      <p className="hint">They hide the problem at scrape time; the lasting fix is in the code that records the metric. Rules drop detail: a per-customer breakdown, once removed, is gone from every dashboard that used it.</p>
      <div className="btn-row">
        <button type="button" className="btn btn-ink" onClick={() => copy(yaml)}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />} {copied ? 'Copied' : 'Copy the rules'}
        </button>
        <button type="button" className="btn btn-line" onClick={onShow}>
          Show the cabinet after the rules
        </button>
      </div>
      <table className="data compare">
        <caption>Before and after the rules</caption>
        <thead>
          <tr>
            <th scope="col" />
            <th scope="col" className="num">
              As scraped
            </th>
            <th scope="col" className="num">
              After the rules
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([k, a, b]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td className="num mono">{a}</td>
              <td className="num mono is-blue">{b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
