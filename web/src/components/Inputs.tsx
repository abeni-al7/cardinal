import { useRef, useState } from 'react'
import { INPUT_LIMIT, thousands, type Fleet, type Report } from '@cardinal/core'

export function PagePanel({ text, report, onText }: { text: string; report: Report; onText: (v: string) => void }) {
  const file = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const [fileError, setFileError] = useState('')
  const read = async (f: File | undefined) => {
    setFileError('')
    if (!f) return
    if (f.size > INPUT_LIMIT) return setFileError(`${f.name} is over ${INPUT_LIMIT / 1_000_000} MB.`)
    onText(await f.text())
  }
  const { parsed } = report
  return (
    <section
      className={`panel page${over ? ' is-over' : ''}`}
      aria-labelledby="page-h"
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        void read(e.dataTransfer.files[0])
      }}
    >
      <h2 id="page-h" className="panel-title">
        Metrics page
      </h2>
      <label className="field-label" htmlFor="page-input">
        The output of <code>curl host:port/metrics</code>
      </label>
      <textarea
        id="page-input"
        className="code-input"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        value={text}
        onChange={(e) => onText(e.target.value)}
        placeholder={'# HELP http_requests_total Requests served.\n# TYPE http_requests_total counter\nhttp_requests_total{method="GET",code="200"} 1027'}
        aria-describedby="page-hint"
      />
      <div className="page-foot">
        <p id="page-hint" className="hint">
          Prometheus text or OpenMetrics. Drop a file here or{' '}
          <button type="button" className="link-btn" onClick={() => file.current?.click()}>
            choose one
          </button>
          . The page stays in this tab.
        </p>
        <input ref={file} type="file" accept=".txt,.prom,.metrics,text/plain" hidden onChange={(e) => void read(e.target.files?.[0])} />
      </div>
      {(fileError || parsed.problems.length > 0) && (
        <ul className="problems" aria-label="Problems reading the page">
          {fileError && <li>{fileError}</li>}
          {parsed.problems.slice(0, 8).map((p, i) => (
            <li key={i}>
              <span className="mono">line {thousands(p.line)}</span> {p.message}
            </li>
          ))}
          {parsed.problems.length > 8 && <li>and {parsed.problems.length - 8} more</li>}
        </ul>
      )}
    </section>
  )
}

export function FleetPanel({ fleet, onFleet }: { fleet: Fleet; onFleet: (f: Partial<Fleet>) => void }) {
  return (
    <section className="panel fleet" aria-labelledby="fleet-h">
      <h2 id="fleet-h" className="panel-title">
        Fleet
      </h2>
      <div className="fact">
        <label htmlFor="fleet-targets">
          Targets
          <span className="fact-hint">Pods or instances that expose this page</span>
        </label>
        <span className="fact-input">
          <input id="fleet-targets" type="number" inputMode="numeric" min={1} max={100000} step={1} value={fleet.targets} onChange={(e) => onFleet({ targets: Number(e.target.value) || 1 })} />
        </span>
      </div>
      <div className="fact">
        <label htmlFor="fleet-price">
          Price per 1,000 series
          <span className="fact-hint">A month, from your vendor or your own sums; leave empty for counts only</span>
        </label>
        <span className="fact-input">
          <span className="unit">$</span>
          <input
            id="fleet-price"
            type="number"
            inputMode="decimal"
            min={0}
            step={0.01}
            value={fleet.price ?? ''}
            placeholder="none"
            onChange={(e) => onFleet({ price: e.target.value === '' ? undefined : Math.max(0, Number(e.target.value)) })}
          />
        </span>
      </div>
    </section>
  )
}

export function Summary({ report }: { report: Report }) {
  const { counts, parsed } = report
  const labels = new Set(counts.families.flatMap((f) => f.labels.map((l) => l.name)))
  const rows: [string, string][] = [
    ['Format', parsed.format === 'openmetrics' ? 'OpenMetrics' : 'Prometheus text'],
    ['Metric families', thousands(counts.families.length)],
    ['Series per scrape', thousands(counts.series)],
    ['Label names', thousands(labels.size)],
    ['Histograms', thousands(counts.families.filter((f) => f.type === 'histogram').length)],
  ]
  return (
    <section className="panel summary" aria-labelledby="summary-h">
      <h2 id="summary-h" className="panel-title">
        This page
      </h2>
      <dl className="summary-list">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd className="mono">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
