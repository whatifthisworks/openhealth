import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { createServer } from 'node:http'

const output = resolve('out')
test('Zulassungsportal · Navigation, Suche, Lizenzen und Nachweise', { timeout: 60000 }, async (t) => {
  // Chromium hands off downloads outside page.route. Serve just the five
  // exported laboratory files on an ephemeral loopback port.
  const downloads = [
    'germany-dmp-nachweis.md',
    'germany-dmp-faelle.csv',
    'germany-pruefakte.md',
    'germany-einzelprotokolle.md',
    'germany-modulfelder.csv',
  ]
  const server = createServer((req, res) => {
    const file = downloads.find((name) => req.url === '/downloads/' + name)
    if (!file) return res.writeHead(404).end()
    res.writeHead(200, { 'Content-Disposition': 'attachment; filename="' + file + '"' })
    res.end(readFileSync(resolve(output, 'downloads', file)))
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const site = 'http://127.0.0.1:' + server.address().port
  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL, headless: true })
  t.after(() => browser.close())
  const errors = []
  async function tab(width, javaScriptEnabled = true) {
    const page = await browser.newPage({
      viewport: { width, height: 900 },
      javaScriptEnabled,
      locale: 'de-DE',
    })
    page.setDefaultTimeout(7500)
    page.on('pageerror', (issue) => errors.push(issue.message))
    await page.route('**/*', (route) => {
      // Next's [[...slug]] assets include URL-encoded square brackets.
      const url = new URL(route.request().url())
      const file = resolve(
        output,
        '.' + decodeURIComponent(url.pathname) + (url.pathname.endsWith('/') ? 'index.html' : ''),
      )
      if (url.origin !== site || !file.startsWith(output + sep)) {
        errors.push('Unexpected request outside the local export')
        return route.abort()
      }
      if (downloads.some((name) => url.pathname === '/downloads/' + name)) return route.continue()
      if (!existsSync(file)) errors.push('Missing asset: ' + url.pathname)
      return existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404 })
    })
    return page
  }

  const page = await tab(1280)
  const mobile = await tab(360)
  const plain = await tab(720, false)
  const search = page.getByRole('dialog')
  await plain.goto(site + '/')
  assert.match(await plain.locator('article').innerText(), /Zulassungsportal/)
  await mobile.goto(site + '/')
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.goto(site + '/')
  await page.locator('.legend a').last().click()
  await page.locator('details[open] [data-review="○ Offen"]').first().waitFor()
  assert.equal(await page.locator('[data-review]:not([hidden])').count(), 8)
  await mobile.goto(site + '/zulassungsakte/')
  const dossier = mobile.getByRole('list', { name: 'Unterlagen der Zulassungsakte' })
  await mobile.getByRole('button', { name: 'Nur Basis' }).waitFor()
  const items = dossier.getByRole('listitem')
  assert.equal(await items.count(), 14)
  await mobile.getByRole('button', { name: 'KBV', exact: true }).click()
  await mobile.getByRole('button', { name: 'TI', exact: true }).click()
  assert.equal(await items.count(), 24)
  const [csv] = await Promise.all([
    mobile.waitForEvent('download'),
    mobile.getByRole('button', { name: 'Auswahl als CSV' }).click(),
  ])
  const outputCsv = readFileSync(await csv.path(), 'utf8')
  assert.equal(outputCsv.match(/"Ungeklärt"/g)?.length, 24)
  assert.ok(outputCsv.includes('"K08"') && outputCsv.includes('"T02"') && !outputCsv.includes('"M01"'))
  await mobile.getByRole('button', { name: 'Alle anzeigen' }).click()
  assert.equal(await items.count(), 37)
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await mobile.getByRole('button', { name: 'Nur Basis' }).click()
  assert.equal(await items.count(), 14)
  await plain.goto(site + '/zulassungsakte/')
  assert.equal(await plain.locator('.dossier li').count(), 37)
  await mobile.goto(site + '/kvdt-katalog/')
  const register = mobile.getByRole('region', { name: 'KVDT-Register' })
  const results = register.getByRole('listitem')
  await register.getByRole('button', { name: 'Weitere Treffer' }).click()
  assert.equal(await results.count(), 24)
  await register.getByRole('searchbox').fill('P2-67')
  assert.equal(await results.count(), 1)
  assert.ok((await results.getByRole('link', {name: /im Original/}).getAttribute('href')).endsWith('#page=18'))
  await register.getByRole('combobox').selectOption('Optional')
  assert.equal(await results.count(), 0)
  await register.getByRole('button', { name: /Feldpositionen/ }).click()
  await register.getByRole('searchbox').fill('0226')
  assert.equal(await results.count(), 2)
  assert.match(await results.last().innerText(), /0213 › 0225 › 0226/)
  await register.getByRole('button', { name: 'Filter zurücksetzen' }).click()
  await register.getByRole('combobox').selectOption('0101')
  assert.match(await register.innerText(), /12 von 125 Treffern/)
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await plain.goto(site + '/qms/')
  assert.equal(await plain.locator('article td').filter({ hasText: /^Q-[a-m]$/ }).count(), 13)
  await page.goto(site + '/abhaengigkeiten/')
  const packages = page.getByRole('searchbox', { name: 'Paket, Version oder Lizenz' })
  await page.getByRole('button', { name: 'Weiter', exact: true }).click()
  await packages.fill('react-hook-form')
  await page
    .getByRole('rowheader', { name: /react-hook-form/ })
    .first()
    .waitFor()
  await page.getByLabel('Abhängigkeit', { exact: true }).selectOption('transitive')
  await page.getByText('Keine Treffer', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'Filter zurücksetzen' }).click()
  await page.getByLabel('Lizenz', { exact: true }).selectOption('MIT')
  assert.equal(
    await page.locator('.oh-inventory tbody tr').first().locator('td').first().textContent(),
    'MIT',
  )
  await mobile.goto(site + '/sicherheitskonzept/')
  await mobile.locator('.network-map').waitFor()
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await mobile.goto(site + '/abhaengigkeiten/')
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.goto(site + '/')
  const sidebar = page.getByRole('complementary')
  const kbv = sidebar.locator('summary').filter({ hasText: 'KBV und Vertragsärzte' })
  await kbv.press('Enter')
  await sidebar.getByRole('link', { name: 'KBV-Zertifizierung' }).click()
  await page.waitForURL(site + '/germany/kbv/')
  const article = page.locator('article[lang=de]')
  assert.equal(await article.locator('details[open]').count(), 0)
  await article.locator('summary').first().press('Space')
  await article.getByRole('link', { name: 'KVDT, ADT, KADT und SADT' }).waitFor()
  assert.equal(await article.locator('details[open]').count(), 1)
  await article.getByRole('button', { name: 'Alle aufklappen' }).click()
  await article.getByRole('button', { name: 'Alle zuklappen' }).waitFor()
  assert.equal(await article.locator('details:not([open])').count(), 0)
  await article.getByRole('button', { name: 'Alle zuklappen' }).click()
  assert.equal(await article.locator('details[open]').count(), 0)
  await page.goto(site + '/germany/hmv/#pr%C3%BCffall-06-zuerst-durchspielen')
  await article.locator('details[open]').getByText('06.4', { exact: true }).waitFor()
  assert.equal(await article.locator('details[open]').count(), 1)

  await page.goto(site + '/germany/hmv/')
  await article.locator('summary').filter({ hasText: 'Nachweise für die Freigabe' }).click()
  await article.locator('a[href="/germany/#h2"]').click()
  await page.waitForURL(site + '/germany/#h2')
  await article.locator('details[open] #h2').waitFor()
  const findings = article.locator('[data-review]')
  assert.equal(await findings.count(), 81)
  const filter = article.getByRole('combobox', { name: 'Prüfstand' })
  await filter.selectOption('✓ Im Test belegt')
  assert.equal(await article.locator('details:not([hidden])').count(), 7)
  assert.equal(await article.locator('[data-review]:not([hidden])').count(), 9)
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')))
  assert.equal(await article.locator('[data-review]:not([hidden])').count(), 81)
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')))
  assert.equal(await article.locator('[data-review]:not([hidden])').count(), 9)
  await page.evaluate(() => {
    location.hash = '#e13'
  })
  await article.locator('details[open] #e13').waitFor()
  assert.equal(await filter.inputValue(), '')
  await filter.selectOption('○ Offen')
  assert.equal(await article.locator('[data-review]:not([hidden])').count(), 8)
  await filter.selectOption('◐ Teilweise')
  assert.equal(await article.locator('[data-review]:not([hidden])').count(), 64)
  await filter.selectOption('')
  await page.keyboard.press('Control+k')
  await search.locator('input').fill('Hautkrebsscreening')
  await search.getByText('Hautkrebsscreening', { exact: true }).first().waitFor()
  await search.getByText('Hautkrebsscreening', { exact: true }).first().click()
  await page.waitForURL(site + '/germany/dmp/#hautkrebsscreening')
  await article.locator('details[open] #hautkrebsscreening').waitFor()
  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')))
  assert.equal(await article.locator('details:not([open])').count(), 0)
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')))
  assert.equal(await article.locator('details[open]').count(), 1)

  await mobile.goto(site + '/germany/physiotherapy/')
  await mobile.getByRole('button', { name: 'Navigation öffnen' }).click()
  const activeSection = mobile.locator('.drawer details').filter({ hasText: 'Heilmittelpraxen' })
  assert.equal(await activeSection.getAttribute('open'), '')
  await activeSection.locator('summary').click()
  assert.equal(await activeSection.getAttribute('open'), null)
  await mobile.locator('.drawer summary').filter({ hasText: 'KBV und Vertragsärzte' }).click()
  await mobile.getByRole('link', { name: 'Muster 13 im Prüflabor', exact: true }).click()
  await mobile.waitForURL(site + '/germany/hmv-cases/')
  await mobile.locator('summary').filter({ hasText: 'PF06' }).click()
  await mobile.getByText('PF06.4', { exact: true }).waitFor()
  const step = mobile.locator('details[open] td').first()
  assert.equal(await step.getAttribute('data-label'), 'Schritt')
  assert.equal(await step.evaluate((el) => getComputedStyle(el, '::before').content), '"Schritt"')
  assert.ok(
    await mobile
      .locator('details[open] table')
      .evaluate((el) => el.scrollWidth <= el.parentElement.clientWidth + 1),
  )
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))

  await mobile.goto(site + '/germany/#h4')
  await mobile.locator('details[open] #h4').waitFor()
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth))

  await plain.goto(site + '/germany/')
  assert.equal(await plain.locator('article .guide-section > a[download]').count(), 8)
  await plain.locator('summary').filter({ hasText: 'DMP, Hautkrebsscreening und Qualitätssicherung' }).click()
  await plain.locator('summary').filter({ hasText: 'Arbeitsunterlagen und lokale Prüfmappe' }).click()
  for (const file of downloads) {
    const link = plain.locator('article .guide-section > a[download="' + file + '"]')
    assert.equal(await link.getAttribute('href'), '/downloads/' + file)
    const [download] = await Promise.all([plain.waitForEvent('download'), link.click()])
    assert.equal(download.suggestedFilename(), file)
    const body = readFileSync(await download.path(), 'utf8')
    if (file === 'germany-modulfelder.csv') {
      assert.equal(body, readFileSync(resolve(output, 'downloads', file), 'utf8'))
      assert.match(body, /;"hmv\//)
    } else if (file === 'germany-einzelprotokolle.md')
      assert.equal(body.match(/^### [A-Z]\d+ ·/gm)?.length, 72)
    else if (file.endsWith('csv')) assert.equal(body.match(/^"E\d+";/gm)?.length, 94)
    else if (file === 'germany-pruefakte.md') assert.equal(body.match(/^## [A-Z]\d+$/gm)?.length, 8)
    else assert.equal(body.match(/^### .*\.xsd ·/gm)?.length, 30)
  }
  assert.equal(await plain.locator('[data-review]').count(), 81)
  const handbook = plain.locator('article .guide-section > a[download="germany-certification.md"]')
  assert.equal(await handbook.getAttribute('href'), '/downloads/germany-certification.md')
  await plain.locator('summary').filter({ hasText: 'HZV und Selektivverträge' }).click()
  await plain.locator('details[open] a[href="/germany/hzv/"]').click()
  await plain.waitForURL(site + '/germany/hzv/')
  assert.deepEqual(errors, [])
})
