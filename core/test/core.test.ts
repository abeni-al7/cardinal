import { describe, expect, it } from 'vitest'
import { analyze, checkShared, count, EXAMPLES, parse, relabel, rulesYaml, shapeOf, toShared, unboundedBy, type SharedCase } from '../src/index.ts'

const example = (id: string) => EXAMPLES.find((e) => e.id === id)!

describe('parse', () => {
  it('reads escapes, quoted names, timestamps and exemplars', () => {
    const p = parse(
      [
        '# TYPE http_requests counter',
        'http_requests_total{path="/a\\"b",code="200"} 4 1700000000000',
        'http_requests_total{path="/c",code="200"} 1 # {trace_id="x"} 1',
        '{"weird.name",job="x"} 3',
        'up 1',
      ].join('\n'),
    )
    expect(p.problems).toEqual([])
    expect(p.families.map((f) => [f.name, f.series.length])).toEqual([
      ['http_requests', 2],
      ['weird.name', 1],
      ['up', 1],
    ])
    expect(p.families[0]!.series[0]!.labels.path).toBe('/a"b')
  })

  it('groups histogram samples under their family and counts each series once', () => {
    const p = parse('# TYPE d histogram\nd_bucket{le="1"} 1\nd_bucket{le="+Inf"} 2\nd_sum 1\nd_count 2\nd_count 2\n')
    expect(p.families).toHaveLength(1)
    expect(p.families[0]!.series).toHaveLength(4)
  })

  it('reports lines it cannot read without giving up on the rest', () => {
    const p = parse('ok 1\nbroken{a="1" 2\nalso_ok{b="2"} 3\n')
    expect(p.families.map((f) => f.name)).toEqual(['ok', 'also_ok'])
    expect(p.problems[0]!.line).toBe(2)
  })

  it('refuses pages over the size limit', () => {
    expect(parse('x 1\n'.repeat(2_100_000)).problems[0]!.message).toMatch(/MB/)
  })
})

describe('shapes', () => {
  it('tells IDs from route names', () => {
    expect(shapeOf('6f1c2a7e-3b4d-4c5e-9f6a-7b8c9d0e1f2a')).toBe('uuid')
    expect(shapeOf('/orders/41234/items')).toBe('path-id')
    expect(shapeOf('/orders/:id')).toBe('plain')
    expect(shapeOf('10.2.3.4:9100')).toBe('ip')
    expect(shapeOf('GET')).toBe('plain')
  })

  it('needs more than a few ID-shaped values, and never flags le', () => {
    expect(unboundedBy('code', ['200', '404', '500'])).toBeNull()
    expect(unboundedBy('le', ['0.1', '1', '+Inf'])).toBeNull()
    expect(unboundedBy('order', ['/a', '12345', '23456', '34567'])?.shape).toBe('number')
  })
})

describe('count', () => {
  it('says how many series each label is responsible for', () => {
    const c = count(parse('m{a="1",b="x"} 1\nm{a="2",b="x"} 1\nm{a="3",b="y"} 1\n'))
    const a = c.families[0]!.labels.find((l) => l.name === 'a')!
    expect(a.values).toBe(3)
    expect(a.removes).toBe(1)
  })
})

describe('relabel', () => {
  it('deletes a label when a replace produces nothing, and drops on match', () => {
    const rules = [
      { action: 'replace' as const, source_labels: ['__name__'], regex: 'm', target_label: 'user', replacement: '', why: '' },
      { action: 'drop' as const, source_labels: ['__name__'], regex: '.+_created', why: '' },
    ]
    expect(relabel({ name: 'm', labels: { user: 'u1', a: 'x' } }, rules)).toEqual({ name: 'm', labels: { a: 'x' } })
    expect(relabel({ name: 'm_created', labels: {} }, rules)).toBeNull()
  })
})

describe('the checkout example', () => {
  const r = analyze({ text: example('checkout').text, fleet: { targets: 40, price: 0.5 } })

  it('finds raw paths and customer IDs, worst first', () => {
    expect(r.verdict).toBe('unbounded')
    expect(r.findings.map((f) => f.id).slice(0, 2)).toEqual(['unbounded:http_request_duration_seconds:path', 'unbounded:cart_items:customer_id'])
  })

  it('rewrites order numbers to :id and keeps the route', () => {
    const s = relabel({ name: 'http_request_duration_seconds_count', labels: { path: '/api/orders/4123456/items', method: 'GET' } }, r.rules)
    expect(s?.labels.path).toBe('/api/orders/:id/items')
  })

  it('replays the page through the rules to a much smaller count', () => {
    expect(r.after!.series).toBeLessThan(r.counts.series / 5)
    expect(rulesYaml(r.rules)).toContain('metric_relabel_configs:')
  })
})

describe('verdicts', () => {
  it('reads the tidy page as bounded and the Python page as waste', () => {
    expect(analyze({ text: example('tidy').text }).verdict).toBe('fine')
    expect(analyze({ text: example('python').text }).verdict).toBe('waste')
  })

  it('does not flag a short fixed set by label name alone', () => {
    const r = analyze({ text: 'q{query="select_cart"} 1\nq{query="insert_order"} 1\nq{query="update_stock"} 1\n' })
    expect(r.findings.filter((f) => f.severity === 'unbounded')).toEqual([])
  })
})

describe('share', () => {
  it('keeps names, counts and findings but no real label value', () => {
    const r = analyze({ text: example('tenants').text, fleet: { targets: 12 } })
    const shared = toShared(r, 'jobs') as SharedCase
    expect(typeof shared).toBe('object')
    expect(shared.text).not.toMatch(/corp\.example|203\.0\.113|prod|3\.4\.1|9f2c1e0/)
    const again = analyze({ text: shared.text, fleet: shared.fleet })
    expect(again.counts.series).toBe(r.counts.series)
    expect(again.findings.map((f) => f.id)).toEqual(r.findings.map((f) => f.id))
    expect(checkShared(JSON.parse(JSON.stringify(shared)))).toEqual(shared)
  })
})
