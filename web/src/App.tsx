import { ChevronDown, FileText, Link2, MessageSquareText } from 'lucide-react'
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { EXAMPLES, analyze, toShared, type Fleet } from '@cardinal/core'
import { Cabinet, type CabinetView } from './components/Cabinet.tsx'
import { FleetPanel, PagePanel, Summary } from './components/Inputs.tsx'
import { ExplainPanel, SharePanel } from './components/Panels.tsx'
import { RulesPanel } from './components/Rules.tsx'
import { Findings, VerdictBand } from './components/Verdict.tsx'
import { load, sharedIdFromPath } from './lib/share.ts'
import { afterCounts, drawerCode } from './lib/view.ts'

const FIRST = EXAMPLES[0]!

function exampleFromUrl(): string | null {
  const id = new URLSearchParams(location.search).get('e')
  return EXAMPLES.some((e) => e.id === id) ? id : null
}

export function App() {
  const startId = exampleFromUrl() ?? (sharedIdFromPath(location.pathname) ? null : FIRST.id)
  const start = EXAMPLES.find((e) => e.id === startId)
  const [text, setText] = useState(start?.text ?? '')
  const [fleet, setFleet] = useState<Fleet>({ targets: start?.targets ?? 1, price: 0.5 })
  const [exampleId, setExampleId] = useState<string | null>(startId)
  const [view, setView] = useState<CabinetView>('before')
  const [open, setOpen] = useState<string | null>(null)
  const [opened, setOpened] = useState<Set<string>>(new Set())
  const [litFinding, setLitFinding] = useState<number | null>(null)
  const [tab, setTab] = useState<'share' | 'explain'>('share')
  const [menu, setMenu] = useState(false)
  const [sharedId] = useState(() => sharedIdFromPath(location.pathname))
  const [loadError, setLoadError] = useState('')
  const tabsRef = useRef<HTMLElement>(null)

  // Typing stays responsive: the count follows the text a beat behind.
  const deferredText = useDeferredValue(text)
  const report = useMemo(() => analyze({ text: deferredText, fleet }), [deferredText, fleet])
  const codes = useMemo(() => new Map(report.counts.families.map((f, i) => [f.name, drawerCode(i)])), [report])
  const unseen = useMemo(() => {
    const after = afterCounts(report.after)
    return new Set(report.counts.families.filter((f) => report.after && (after.get(f.name) ?? 0) !== f.series && !opened.has(f.name)).map((f) => f.name))
  }, [report, opened])

  // The left column scrolls on its own on wide screens; say so until its end is in view.
  const leftRef = useRef<HTMLDivElement>(null)
  const [leftEnd, setLeftEnd] = useState(true)
  const onLeftScroll = useCallback(() => {
    const el = leftRef.current
    if (el) setLeftEnd(el.scrollHeight - el.scrollTop - el.clientHeight < 24)
  }, [])
  useEffect(() => {
    const el = leftRef.current
    if (!el) return
    const ro = new ResizeObserver(onLeftScroll)
    ro.observe(el)
    for (const c of Array.from(el.children)) ro.observe(c)
    return () => ro.disconnect()
  }, [onLeftScroll])

  useEffect(() => {
    if (!sharedId) return
    load(sharedId)
      .then(({ doc }) => {
        setText(doc.text)
        setFleet(doc.fleet)
        setExampleId(null)
      })
      .catch((e: Error) => setLoadError(e.message))
  }, [sharedId])

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent) => !(e.target as Element).closest('.menu-wrap') && setMenu(false)
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [menu])

  const reset = () => {
    setOpen(null)
    setOpened(new Set())
    setLitFinding(null)
  }

  const openExample = (id: string) => {
    const e = EXAMPLES.find((x) => x.id === id)!
    setText(e.text)
    setFleet((f) => ({ ...f, targets: e.targets }))
    setExampleId(id)
    setView('before')
    reset()
    setMenu(false)
    history.replaceState(null, '', `/?e=${id}`)
  }

  const openDrawer = useCallback((family: string, scroll = false) => {
    setOpen(family)
    setOpened((s) => new Set(s).add(family))
    const n = report.findings.findIndex((f) => f.family === family) + 1
    setLitFinding(n || null)
    if (scroll) document.getElementById('cabinet')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [report])

  const citeFinding = useCallback((n: number) => {
    setLitFinding(n)
    document.getElementById(`finding-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [])

  const openTab = (t: 'share' | 'explain') => {
    setTab(t)
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const example = EXAMPLES.find((e) => e.id === exampleId)
  const hasSeries = report.counts.series > 0

  return (
    <div className="app">
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="Cardinal home">
          <svg width="26" height="22" viewBox="0 0 26 22" aria-hidden="true">
            <rect x="1" y="1" width="24" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M1 11h24" stroke="currentColor" strokeWidth="1.5" />
            <rect x="8" y="4" width="10" height="4" fill="currentColor" />
            <rect x="8" y="14" width="10" height="4" fill="currentColor" />
          </svg>
          Cardinal
        </a>
        <p className="tagline">See which labels make your metrics series</p>
        <nav className="topbar-actions" aria-label="Page actions">
          <div className="menu-wrap">
            <button type="button" className="btn btn-bar" aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu((m) => !m)}>
              Examples <ChevronDown size={16} aria-hidden="true" />
            </button>
            {menu && (
              <ul className="menu" onKeyDown={(e) => e.key === 'Escape' && setMenu(false)}>
                {EXAMPLES.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => openExample(e.id)} autoFocus={e.id === FIRST.id}>
                      <strong>{e.title}</strong>
                      <span>{e.story.replaceAll('`', '')}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="button" className="btn btn-bar" onClick={() => openTab('share')}>
            <Link2 size={16} aria-hidden="true" /> Share
          </button>
          <button type="button" className="btn btn-bar" onClick={() => openTab('explain')}>
            <MessageSquareText size={16} aria-hidden="true" /> Explain
          </button>
        </nav>
      </header>

      <main className="work">
        {loadError && (
          <p className="form-error page-error" role="alert">
            {loadError}
          </p>
        )}
        <div className="col-left" ref={leftRef} onScroll={onLeftScroll}>
          <PagePanel
            text={text}
            report={report}
            onText={(v) => {
              setText(v)
              setExampleId(null)
              reset()
            }}
          />
          {example && (
            <p className="example-story">
              <FileText size={14} aria-hidden="true" /> Generated example with made-up names: {example.story.replaceAll('`', '')}
            </p>
          )}
          <FleetPanel fleet={fleet} onFleet={(f) => setFleet((x) => ({ ...x, ...f, targets: Math.min(100000, Math.max(1, Math.round(f.targets ?? x.targets))) }))} />
          {hasSeries && <Summary report={report} />}
          {hasSeries && (
            <section className="panel tabs" ref={tabsRef} aria-label="Share and explain">
              <div className="tablist" role="tablist">
                <button type="button" role="tab" aria-selected={tab === 'share'} className={tab === 'share' ? 'is-on' : ''} onClick={() => setTab('share')}>
                  Share
                </button>
                <button type="button" role="tab" aria-selected={tab === 'explain'} className={tab === 'explain' ? 'is-on' : ''} onClick={() => setTab('explain')}>
                  Explain
                </button>
              </div>
              {tab === 'share' ? <SharePanel sharedId={sharedId} makeDoc={(title) => toShared(report, title)} /> : <ExplainPanel report={report} onFinding={citeFinding} />}
            </section>
          )}
          {!leftEnd && (
            <button type="button" className="col-more" onClick={() => leftRef.current?.scrollBy({ top: leftRef.current.clientHeight * 0.8, behavior: 'smooth' })}>
              <ChevronDown size={16} aria-hidden="true" /> More below: the page summary, Share and Explain
            </button>
          )}
        </div>
        <div className="col-right">
          {!hasSeries ? (
            <section className="panel empty-state">
              <h2>Paste a metrics page to count its series</h2>
              <p>Run <code>curl -s localhost:9090/metrics</code> against any service and paste the output on the left, drop the file, or open one of the examples.</p>
            </section>
          ) : (
            <>
              <VerdictBand report={report} />
              <Cabinet report={report} view={view} onView={setView} open={open} onOpen={(f) => openDrawer(f)} unseen={unseen} />
              <Findings report={report} highlight={litFinding} codeOf={(f) => codes.get(f)} onOpen={(f) => openDrawer(f, true)} />
              <RulesPanel
                report={report}
                onShow={() => {
                  setView('after')
                  document.getElementById('cabinet')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
              />
            </>
          )}
        </div>
      </main>
      <footer className="footer">
        <p>Cardinal counts the series a page makes in one scrape the way Prometheus stores them: one per distinct set of labels, with histogram buckets, sums, counts and created series each counted. Rules are replayed with Prometheus’ relabeling semantics. The page stays in this tab unless you share or explain it.</p>
      </footer>
    </div>
  )
}
