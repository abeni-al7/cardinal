// The server's tests read a case the page really writes. Regenerate with UPDATE_FIXTURE=1.

import { readFileSync, writeFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { analyze, EXAMPLES, toShared, type SharedCase } from '../src/index.ts'

const path = new URL('../../server/internal/api/testdata/case.json', import.meta.url)

it('matches the fixture the server tests use', () => {
  const e = EXAMPLES.find((x) => x.id === 'tenants')!
  const doc = toShared(analyze({ text: e.text, fleet: { targets: e.targets, price: 0.5 } }), 'Job runner') as SharedCase
  const json = JSON.stringify(doc, null, 2) + '\n'
  if (process.env.UPDATE_FIXTURE) writeFileSync(path, json)
  expect(readFileSync(path, 'utf8')).toBe(json)
})
