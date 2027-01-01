import { test } from 'node:test'
import process from 'node:process'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const modules = JSON.parse(readFileSync('web/src/demo-modules.json', 'utf8'))

test('Lesedemo · Profile, Klinik, Empfang, Satzprüfung, Medikationslabor und Modulkatalog', async (t) => {
  const local = process.env.DEMO_URL
    ? null
    : await preview({ mode: 'public-demo', preview: { host: '127.0.0.1', port: 0 } })
  if (local) t.after(() => local.close())
  const url = process.env.DEMO_URL || local.resolvedUrls.local[0]
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined })
  t.after(() => browser.close())
  for (const width of [1280, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 840 }, locale: 'de-DE' })
    page.setDefaultTimeout(6000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('request', (req) => {
      if (
        req.method() !== 'GET' ||
        new URL(req.url()).origin !== new URL(url).origin ||
        req.url().includes('/api/')
      )
        errors.push(req.url())
    })
    page.on('response', (res) => {
      if (res.status() >= 400) errors.push(res.status() + ' ' + res.url())
    })
    const button = (name) => page.getByRole('button', { name, exact: true })
    const heading = (name) => page.getByRole('heading', { name, level: 1, exact: true }).waitFor()
    const fit = async () => {
      assert.deepEqual(
        await page.evaluate(() =>
          Array.from(document.querySelectorAll('html,.demo-bar,.example-page,.example-wrap,dialog[open]'))
            .filter((el) => el.scrollWidth > el.clientWidth + 1)
            .map((el) => el.className || el.nodeName),
        ),
        [],
        width + 'px ' + page.url(),
      )
      assert.equal(
        await page.locator('main textarea,main input:not([type=search]),main [contenteditable=true]').count(),
        0,
      )
    }
    const shot = async (label) => {
      if (process.env.DEMO_SHOTS)
        await page.screenshot({ path: process.env.DEMO_SHOTS + '/' + label + '-' + width + '.png' })
    }
    const open = async (name) => {
      const toggle = button('Seitenleiste umschalten')
      if ((await toggle.getAttribute('aria-expanded')) === 'false') await toggle.click()
      await page
        .getByRole('navigation', { name: 'Hauptnavigation' })
        .getByRole('button', { name, exact: true })
        .click()
      await heading(name)
    }
    const profile = page.getByRole('combobox', { name: 'Fachbereich wechseln' })
    await page.goto(url + '?fachbereich=klinik')
    await heading('Klinikübersicht')
    await page.getByRole('term').filter({ hasText: 'Aufnahme' }).waitFor()
    assert.equal(await profile.locator('option').count(), 5)
    await shot('station')
    await fit()
    const areas = page.getByRole('group', { name: 'Klinikmodule' }).getByRole('button')
    assert.equal(await areas.count(), 7)
    for (const btn of await areas.all()) {
      await btn.click()
      await fit()
      assert.equal(await btn.getAttribute('aria-pressed'), 'true')
    }
    await button('Zahlungsabgleich').click()
    await page.getByText(/600,00 € offen/).waitFor()
    await button('Patientenkurve').click()
    await button('Temperatur').click()
    await page.getByRole('combobox', { name: 'Klinikfall' }).selectOption('1')
    await button('Temperatur').click()
    await page.getByText(/Temperatur in °C/).waitFor()
    await shot('kurve')
    await button('Patientenakte öffnen').click()
    await page.getByText('Felix Wald', { exact: true }).first().waitFor()
    await open('KI-Praxisempfang')
    await button('Erstanfrage').click()
    await page.getByText(/keine Akte angelegt/).waitFor()
    await fit()
    await shot('empfang')
    await open('Gesprächsassistenz')
    await button('Termin').click()
    await page.getByText('Nicht belegt', { exact: true }).waitFor()
    await fit()
    await open('E-Rezept und ePA')
    await button('4. Freigabe').click()
    await page.getByText(/Testpräparat A · sichtbar/).waitFor()
    await button('5. Widerruf').click()
    await page.getByText('Freigabe widerrufen · ausgeblendet', { exact: true }).waitFor()
    await fit()
    await open('Erweiterungen')
    const cards = page.getByRole('button', { name: /^Beispiel für / })
    assert.equal(await cards.count(), 32)
    await button('Im Fachbereich').click()
    assert.ok((await cards.count()) > 0 && (await cards.count()) < 32)
    await button('Alle').click()
    await shot('katalog')
    await page.getByRole('combobox', { name: 'Bereich filtern' }).selectOption('Klinik')
    assert.equal(await cards.count(), 7)
    await page.getByRole('searchbox', { name: 'Module suchen' }).fill('PEPP')
    assert.equal(await cards.count(), 1)
    await cards.click()
    const dialog = page.getByRole('dialog')
    await dialog.getByText('Testrechnung', { exact: false }).first().waitFor()
    await dialog.locator('summary').first().click()
    await fit()
    await dialog.getByRole('link', { name: 'Ablauf öffnen' }).click()
    await heading('Klinikübersicht')
    await button('Kodierprüfung').waitFor()
    await profile.selectOption('zahnarztpraxis')
    await heading('Startseite')
    assert.equal(new URL(page.url()).searchParams.has('modul'), false)
    await open('Behandlungspläne')
    await page.getByRole('heading', { name: /Kronenanprobe/ }).waitFor()
    await button('Zahntechnik').click()
    await page.getByText('Schichtkeramik').waitFor()
    await fit()
    await page.goto(url + '?modul=gruppentherapie')
    await heading('Gruppentherapie')
    await button('Nachrücken').click()
    await page.getByText(/8 von 8 Plätzen belegt/).waitFor()
    await fit()
    assert.equal(await profile.inputValue(), 'psychotherapie')
    const exercise = async (m) => {
      const current = page.getByRole('dialog', { name: m.name, exact: true })
      const example = current.getByRole('region', { name: 'Interaktives Beispiel' })
      await example.waitFor()
      const progress = example.locator('li[aria-current=step]')
      const preview = example.locator('dl')
      const options = example.getByRole('group', { name: 'Auswahl' }).getByRole('button')
      const start = await preview.innerText()
      assert.equal(await options.count(), m.slug === 'heilmittel-verordnen' ? 5 : 2)
      await fit()
      await (width === 320 ? options.last() : options.first()).click()
      assert.notEqual(await preview.innerText(), start, m.slug)
      assert.equal(await options.count(), 2)
      const intermediate = await preview.innerText()
      if (m.slug === 'praxisdisplays-paperlesspaper') await shot('schild')
      await fit()
      await (width === 390 ? options.last() : options.first()).click()
      await button('Neu starten').waitFor()
      assert.match(await progress.innerText(), /Ergebnis/)
      const outcome = await preview.innerText()
      assert.notEqual(outcome, intermediate, m.slug)
      await fit()
      await button('Schritt zurück').click()
      assert.equal(await preview.innerText(), intermediate, m.slug)
      await (width === 390 ? options.first() : options.last()).click()
      await button('Neu starten').waitFor()
      assert.notEqual(await preview.innerText(), outcome, m.slug)
      await button('Neu starten').click()
      assert.equal(await preview.innerText(), start, m.slug)
      assert.equal(await button('Schritt zurück').count(), 0)
      await current.getByRole('button', { name: 'Schließen', exact: true }).click()
      await current.waitFor({ state: 'hidden' })
      assert.equal(new URL(page.url()).searchParams.has('modul'), false)
    }
    if (width !== 1280) {
      await page.goto(url + '?ansicht=module')
      await heading('Erweiterungen')
    }
    let tested = 0
    for (const m of Object.values(modules)) {
      if (width === 1280) await page.goto(url + '?modul=' + m.slug)
      if (
        !['Klinik', 'Zahnmedizin'].includes(m.area) &&
        !['gruppentherapie', 'ki-praxisempfang', 'gespraechsprotokoll', 'medikationslabor'].includes(m.slug)
      ) {
        if (width !== 1280) await button('Beispiel für ' + m.name).click()
        await exercise(m)
        tested++
      } else if (width === 1280) {
        if (m.area === 'Klinik')
          await page.getByRole('heading', { name: m.name, exact: true, level: 3 }).waitFor()
        else if (m.area === 'Zahnmedizin') await heading('Behandlungspläne')
        else if (m.slug === 'gruppentherapie') await heading('Gruppentherapie')
        else if (m.slug === 'ki-praxisempfang') await heading('KI-Praxisempfang')
        else if (m.slug === 'gespraechsprotokoll') await heading('Gesprächsassistenz')
        else if (m.slug === 'medikationslabor') await heading('E-Rezept und ePA')
        await fit()
      }
    }
    assert.equal(tested, 19)
    assert.deepEqual(errors, [])
    await page.close()
  }
})
