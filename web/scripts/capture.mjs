// Captures the states the finish review looks at:
//   node scripts/capture.mjs [url] [out-dir]

import { chromium } from 'playwright'

const url = (process.argv[2] ?? 'http://localhost:5200/').replace(/\/$/, '')
const out = process.argv[3] ?? '../.impeccable/review'
const errors = []
const browser = await chromium.launch()

async function page(width, height, path = '/', wait = '.verdict') {
  const p = await browser.newPage({ viewport: { width, height } })
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await p.goto(url + path)
  await p.evaluate(() => document.fonts.ready)
  await p.locator(wait).waitFor({ timeout: 20000 })
  await p.waitForTimeout(400)
  return p
}

const shot = (p, name, opts = {}) => p.screenshot({ path: `${out}/${name}.png`, ...opts })

const d = await page(1440, 900, '/?e=checkout')
await shot(d, 'desktop')
await shot(d, 'desktop-full', { fullPage: true })
await d.locator('.cabinet-panel').screenshot({ path: `${out}/desktop-cabinet.png` })
await d.getByRole('button', { name: /cart_items/ }).click()
await d.waitForTimeout(300)
await d.locator('.cabinet-panel').screenshot({ path: `${out}/desktop-drawer.png` })
await d.getByRole('tab', { name: 'After the rules' }).click()
await d.waitForTimeout(500)
await d.locator('.cabinet-panel').screenshot({ path: `${out}/desktop-after.png` })
await d.locator('.rules').screenshot({ path: `${out}/desktop-rules.png` })
await d.evaluate(() => window.scrollTo(0, 0))
await d.getByRole('button', { name: 'Examples' }).click()
await shot(d, 'desktop-examples')
await d.keyboard.press('Escape')

for (const [id, name] of [
  ['tenants', 'desktop-tenants'],
  ['python', 'desktop-python'],
  ['tidy', 'desktop-tidy'],
]) {
  const p = await page(1440, 900, `/?e=${id}`)
  await shot(p, name, { fullPage: true })
  await p.close()
}

const k = await page(1440, 900, '/?e=tenants')
await k.getByRole('button', { name: /Open drawer/ }).nth(1).click()
await k.waitForTimeout(800)
await shot(k, 'desktop-open-from-finding')

const empty = await page(1440, 900, '/')
await empty.locator('.code-input').fill('')
await empty.waitForTimeout(300)
await shot(empty, 'desktop-empty', { fullPage: true })

const bad = await page(1440, 900, '/')
await bad.locator('.code-input').fill('ok_metric 1\nbroken{a="1" 2\n# TYPE x widget\nx 1\n')
await bad.waitForTimeout(300)
await bad.locator('.page').screenshot({ path: `${out}/desktop-problems.png` })

const t = await page(1024, 768, '/?e=checkout')
await shot(t, 'tablet', { fullPage: true })
const m = await page(390, 844, '/?e=checkout')
await shot(m, 'mobile')
await shot(m, 'mobile-full', { fullPage: true })
const mobileOverflow = await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

await browser.close()
console.log(JSON.stringify({ errors, mobileOverflow }))
