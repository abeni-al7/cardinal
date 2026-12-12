import { Fragment } from 'react'
import { thousands, SHAPE_TEXT, type Counts, type FamilyStat, type Report } from '@cardinal/core'
import { afterCounts, ALWAYS, depth, drawerCode, MAX_DRAWERS, runaway, SMALL } from '../lib/view.ts'

export type CabinetView = 'before' | 'after'

interface Props {
  report: Report
  view: CabinetView
  onView: (v: CabinetView) => void
  open: string | null
  onOpen: (family: string) => void
  /** Drawers whose count the rules change, until each is opened. */
  unseen: Set<string>
}

export function Cabinet({ report, view, onView, open, onOpen, unseen }: Props) {
  const fams = report.counts.families
  const after = afterCounts(report.after)
  const most = fams[0]?.series ?? 1
  const shown = fams.slice(0, MAX_DRAWERS).filter((f, i) => i < ALWAYS || f.series >= SMALL || runaway(f) || f.name === open)
  const small = fams.filter((f) => !shown.includes(f))
  const showAfter = view === 'after' && !!report.after
  const opened = fams.find((f) => f.name === open) ?? fams[0]
  return (
    <section className="panel cabinet-panel" id="cabinet" aria-labelledby="cabinet-h">
      <div className="panel-head">
        <h2 id="cabinet-h" className="panel-title">
          The cabinet
        </h2>
        <div className="seg" role="tablist" aria-label="Counts to show">
          <button type="button" role="tab" aria-selected={view === 'before'} className={view === 'before' ? 'is-on' : ''} onClick={() => onView('before')}>
            As scraped
          </button>
          <button type="button" role="tab" aria-selected={view === 'after'} className={view === 'after' ? 'is-on is-blue' : ''} disabled={!report.after} onClick={() => onView('after')}>
            After the rules
          </button>
        </div>
      </div>
      <p className="board-note">
        One drawer per metric family, fullest first; a card is one series in one scrape. The gauge is on a log scale, so small drawers stay visible next to a big one. A red top rule marks a drawer split by a label that keeps growing.
        {showAfter && ' Counts after the rules are in blue beside the old ones.'}
      </p>
      <ol className="cabinet" aria-label="Metric families by series">
        {shown.map((f) => {
          const i = fams.indexOf(f)
          const a = after.get(f.name) ?? 0
          const changed = !!report.after && a !== f.series
          const n = showAfter ? a : f.series
          // After the rules, the red rule stays only where a growing label survives them.
          const fa = report.after?.families.find((x) => x.name === f.name)
          const red = showAfter ? !!fa && runaway(fa) : runaway(f)
          return (
            <li key={f.name}>
              <button
                type="button"
                className={`drawer${red ? ' is-runaway' : ''}${opened?.name === f.name ? ' is-open' : ''}${showAfter && changed ? ' is-changed' : ''}`}
                aria-pressed={opened?.name === f.name}
                onClick={() => onOpen(f.name)}
              >
                <span className="drawer-code mono">{drawerCode(i)}</span>
                {red && <span className="visually-hidden">Keeps growing. </span>}
                <span className="holder mono" title={f.name}>
                  {f.name.split('_').map((part, k) => (
                    <Fragment key={k}>
                      {k > 0 && (
                        <>
                          _<wbr />
                        </>
                      )}
                      {part}
                    </Fragment>
                  ))}
                </span>
                <span className="drawer-count mono">
                  {showAfter && changed && <s className="was">{thousands(f.series)}</s>}
                  <span className={showAfter && changed ? 'is-blue' : ''}>{thousands(n)}</span>
                  {showAfter && changed && unseen.has(f.name) && <span className="dot" role="img" aria-label="changed, not yet opened" />}
                </span>
                <span className="gauge" aria-hidden="true">
                  <span className="gauge-fill" style={{ width: `${depth(n, most) * 100}%` }} />
                  {showAfter && changed && <span className="gauge-was" style={{ left: `${depth(f.series, most) * 100}%` }} />}
                </span>
                <span className="drawer-type">{f.type === 'untyped' ? 'no type' : f.type}</span>
              </button>
            </li>
          )
        })}
      </ol>
      {small.length > 0 && (
        <p className="board-more">
          {small.length} small {small.length === 1 ? 'drawer holds' : 'drawers hold'} {thousands(small.reduce((s, f) => s + f.series, 0))} series between them:{' '}
          {small.slice(0, 40).map((f, k) => (
            <span key={f.name}>
              {k > 0 && ', '}
              <button type="button" className="link-btn mono" onClick={() => onOpen(f.name)}>
                {f.name}
              </button>
            </span>
          ))}
          {small.length > 40 && ` and ${small.length - 40} more`}.
        </p>
      )}
      {opened && <Drawer f={opened} code={drawerCode(fams.indexOf(opened))} after={report.after} showAfter={showAfter} values={report} />}
    </section>
  )
}

function Drawer({ f, code, after, showAfter, values }: { f: FamilyStat; code: string; after?: Counts; showAfter: boolean; values: Report }) {
  const a = after?.families.find((x) => x.name === f.name)
  const fam = values.parsed.families.find((x) => x.name === f.name)
  const example = (label: string) => {
    const seen = new Set<string>()
    for (const s of fam?.series ?? []) {
      const v = s.labels[label]
      if (v !== undefined) seen.add(v)
      if (seen.size >= 3) break
    }
    return [...seen]
  }
  return (
    <div className="drawer-open" aria-live="polite">
      <div className="card-head">
        <span className="drawer-code mono">{code}</span>
        <h3 className="mono">{f.name}</h3>
        <span className="card-meta">
          {f.type === 'untyped' ? 'no TYPE' : f.type}
          {f.buckets ? `, ${f.buckets} buckets` : ''}, {thousands(f.series)} series
          {showAfter && a && a.series !== f.series && <span className="is-blue">, {thousands(a.series)} after the rules</span>}
          {showAfter && !a && <span className="is-blue">, dropped by the rules</span>}
        </span>
      </div>
      {f.help && <p className="card-help">{f.help}</p>}
      {f.labels.length === 0 ? (
        <p className="empty">No labels: one series per sample name.</p>
      ) : (
        <div className="table-scroll">
          <table className="data guide-cards">
            <caption className="visually-hidden">Labels on {f.name}</caption>
            <thead>
              <tr>
                <th scope="col">Label</th>
                <th scope="col" className="num">
                  Values
                </th>
                <th scope="col" className="num">
                  Series it makes
                </th>
                <th scope="col">Looks like</th>
                <th scope="col">Examples</th>
              </tr>
            </thead>
            <tbody>
              {f.labels.map((l) => (
                <tr key={l.name} className={l.unbounded && l.removes > 0 ? 'is-runaway' : ''}>
                  <th scope="row" className="mono">
                    {l.name}
                  </th>
                  <td className="num mono" data-label="values">
                    {thousands(l.values)}
                  </td>
                  <td className="num mono" data-label="series it makes">
                    {l.removes ? thousands(l.removes) : 'none'}
                  </td>
                  <td>{l.unbounded ? <span className="stamp">{l.unbounded.shape === 'name' ? 'per user or request' : SHAPE_TEXT[l.unbounded.shape]}</span> : l.name === 'le' ? 'buckets' : l.name === 'quantile' ? 'quantiles' : 'a fixed set'}</td>
                  <td className="mono examples">{example(l.name).join('  ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="hint">“Series it makes” is how many series would merge if the label were removed from this family alone.</p>
    </div>
  )
}
