import { describe, expect, it } from 'vitest'
import { EXAMPLES, analyze } from '@cardinal/core'
import { buildPrompt, citations } from '../src/lib/explain.ts'
import { depth, drawerCode } from '../src/lib/view.ts'

const report = (id: string) => {
  const e = EXAMPLES.find((x) => x.id === id)!
  return analyze({ text: e.text, fleet: { targets: e.targets } })
}

describe('the cabinet', () => {
  it('codes drawers by rank, six to a letter', () => {
    expect([0, 5, 6, 13].map(drawerCode)).toEqual(['A1', 'A6', 'B1', 'C2'])
  })

  it('keeps a one-card drawer visible next to a large one', () => {
    expect(depth(1, 3264)).toBeGreaterThan(0.04)
    expect(depth(3264, 3264)).toBe(1)
    expect(depth(0, 10)).toBe(0)
  })
})

describe('explain', () => {
  it('sends names, counts and shapes, never a label value', () => {
    const prompt = buildPrompt(report('tenants'))
    expect(prompt).toContain('queue_depth')
    expect(prompt).not.toMatch(/corp\.example|203\.0\.113|\b[0-9a-f]{8}-[0-9a-f]{4}-/)
  })

  it('separates citations of real findings from invented ones', () => {
    expect(citations('See [F1] and F2, also F9.', 2)).toEqual({ known: [1, 2], unknown: [9] })
  })
})
