import { compact, fleetTotal, money, thousands, VERDICT_TEXT, type Finding, type Report, type Severity } from '@cardinal/core'
import { Coded } from './Coded.tsx'

export const SEVERITY_TEXT: Record<Severity, string> = { unbounded: 'Grows', heavy: 'Heavy', waste: 'Unread', note: 'Note' }

export function VerdictBand({ report }: { report: Report }) {
  const v = VERDICT_TEXT[report.verdict]
  const now = fleetTotal(report.counts.series, report.fleet)
  const after = report.after ? fleetTotal(report.after.series, report.fleet) : undefined
  return (
    <section className={`verdict${report.verdict === 'unbounded' ? ' is-problem' : ''}`} aria-labelledby="verdict-h">
      <div className="verdict-word">
        <h2 id="verdict-h">{v.title}</h2>
        <p>{v.line}</p>
      </div>
      <dl className="verdict-cells">
        <div>
          <dt>One scrape</dt>
          <dd>{thousands(report.counts.series)}</dd>
        </div>
        <div>
          <dt>Across {report.fleet.targets === 1 ? 'one target' : `${thousands(report.fleet.targets)} targets`}</dt>
          <dd>{compact(now.series)}</dd>
        </div>
        <div>
          <dt>A month</dt>
          <dd className={now.cost === undefined ? 'is-prose' : ''}>{now.cost !== undefined ? money(now.cost) : 'set a price'}</dd>
        </div>
        <div>
          <dt>With the rules</dt>
          <dd className={after ? 'is-blue' : 'is-prose'}>{after ? `${compact(after.series)}${after.cost !== undefined ? `, ${money(after.cost)}` : ''}` : 'nothing to drop'}</dd>
        </div>
      </dl>
    </section>
  )
}

export function Findings({ report, highlight, codeOf, onOpen }: { report: Report; highlight: number | null; codeOf: (family: string) => string | undefined; onOpen: (family: string) => void }) {
  const fs = report.findings
  return (
    <section className="panel findings-panel" aria-labelledby="findings-h">
      <h2 id="findings-h" className="panel-title">
        Findings <span className="count mono">{fs.length}</span>
      </h2>
      {fs.length === 0 ? (
        <p className="empty">Nothing to report: no label grows with traffic and nothing obvious is wasted.</p>
      ) : (
        <ol className="findings">
          {fs.map((f, i) => (
            <FindingItem key={f.id} f={f} n={i + 1} lit={highlight === i + 1} code={f.family ? codeOf(f.family) : undefined} onOpen={onOpen} />
          ))}
        </ol>
      )}
    </section>
  )
}

function FindingItem({ f, n, lit, code, onOpen }: { f: Finding; n: number; lit: boolean; code?: string; onOpen: (family: string) => void }) {
  return (
    <li id={`finding-${n}`} className={`finding${f.severity === 'unbounded' ? ' is-problem' : ''}${lit ? ' is-lit' : ''}`}>
      <div className="finding-head">
        <span className="finding-n mono">F{n}</span>
        <span className={`sev sev-${f.severity}`}>{SEVERITY_TEXT[f.severity]}</span>
        <h3>
          <Coded text={f.title} />
        </h3>
      </div>
      <p>
        <Coded text={f.detail} />
      </p>
      {f.saves > 0 && (
        <p className="finding-saves">
          The rules for it save <strong className="mono is-blue">{thousands(f.saves)}</strong> series a scrape.
        </p>
      )}
      <p>
        <strong>Fix</strong> <Coded text={f.fix} />
      </p>
      {f.family && code && (
        <button type="button" className="link-btn" onClick={() => onOpen(f.family!)}>
          Open drawer {code}
        </button>
      )}
    </li>
  )
}
