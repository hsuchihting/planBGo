import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const origin = process.env.TEST_URL || 'http://127.0.0.1:3100'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  p.setDefaultTimeout(10000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 160))
  })
  await p.goto(origin, { timeout: 60000 })
  await p.waitForFunction(
    () => document.querySelector('#__nuxt')?.__vue_app__,
    null,
    { timeout: 30000 },
  )
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  )
  const up = p.getByRole('button', { name: '回到頂端' })
  await p.evaluate(() => window.scrollTo(0, 300))
  await p.waitForTimeout(120)
  assert.equal(await up.count(), 0)
  await p.evaluate(() => {
    window.fadeTimes = []
    document.addEventListener(
      'transitionend',
      (event) => {
        if (
          event.target.matches('.scroll-top') &&
          event.propertyName === 'opacity'
        )
          window.fadeTimes.push([
            event.elapsedTime,
            getComputedStyle(event.target).opacity,
          ])
      },
      true,
    )
    window.scrollTo(0, 301)
  })
  await up.waitFor({ timeout: 700 })
  await p.waitForTimeout(650)
  assert.ok(await up.isVisible())
  await p.evaluate(() => window.scrollTo(0, 580))
  await p.waitForTimeout(550)
  assert.ok(await up.isVisible())
  await p.locator('.scroll-top').waitFor({ state: 'hidden', timeout: 1250 })
  await p.waitForFunction(() => window.fadeTimes.length >= 2)
  assert.deepEqual(await p.evaluate(() => window.fadeTimes), [
    [0.3, '1'],
    [0.3, '0'],
  ])
  await p.evaluate(() => window.scrollTo(0, 620))
  await up.click()
  await p.waitForFunction(() => window.scrollY === 0)
  await p.locator('.regions button').getByText('離島').click()
  await p.locator('.forecast').getByText('連江縣').waitFor()
  assert.equal(
    await p.locator('select[aria-label="全部縣市"] optgroup option').count(),
    22,
  )
  await p.locator('select[aria-label="全部縣市"]').selectOption('kinmen')
  await p.getByText('6 個景點').waitFor()
  await p.locator('select[aria-label="全部縣市"]').selectOption('taipei')
  await p
    .getByText('22 個景點')
    .waitFor()
    .catch((e) => {
      console.log(errors)
      throw e
    })
  await p.locator('.actions button').first().click()
  await p.locator('.actions button').nth(1).click()
  await p.reload()
  await p.locator('.floating').click()
  await p.getByText('複製 LINE 分享文案').click()
  await p.getByText('已複製，貼到 LINE 分享吧').waitFor()
  const link = (await p.evaluate(() => navigator.clipboard.readText()))
    .split('\n')
    .at(-1)
  assert.ok(link.startsWith(origin + '/trip?spots=tpe-001,tpe-002'))
  await p.goto(link)
  await p.locator('.row').nth(2).waitFor()
  await p.goto(origin + '/rainy/taipei')
  await p.locator('a[href="/rainy/taipei/free"]').first().click()
  await p.getByRole('heading', { name: '台北市免費室內景點' }).waitFor()
  await p.locator('.card a').first().click()
  await p.getByText('查看附近即時車位').waitFor()
  console.log('Mobile filters, storage, sharing, navigation OK')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
