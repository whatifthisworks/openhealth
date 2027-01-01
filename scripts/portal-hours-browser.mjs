import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { calendarDate, plusDays, weekday } from '../shared/dates.ts'
import { testServer } from '../server/testing.ts'
import { testProvider } from '../server/test-provider.ts'

test(
  'Terminportal · Besuchsgrund und Sprechzeit anlegen, im zweiten Browser wählen, anfragen und beenden',
  { timeout: 90000 },
  async (t) => {
    const { url, login } = await testServer(t, false, testProvider, true)
    const origin = new URL(url).origin
    const headers = await login()
    const keycloakId = randomUUID()
    const created = await fetch(url + '/users', {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Empfang',
        email: 'empfang@example.invalid',
        keycloakId,
        role: 'reception',
      }),
    })
    assert.equal(created.status, 201)
    const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
    const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL, headless: true })
    t.after(() => browser.close())
    mkdirSync('output/playwright', { recursive: true })
    const errors = []
    const staff = await browser.newPage({ locale: 'de-DE', viewport: { width: 1360, height: 950 } })
    const web = await browser.newPage({ locale: 'de-DE', viewport: { width: 360, height: 800 } })
    const [name, value] = (await login(keycloakId)).cookie.split('=')
    await staff.context().addCookies([{ name, value, url: origin + '/', httpOnly: true, sameSite: 'Strict' }])
    for (const p of [web, staff]) {
      p.setDefaultTimeout(10000)
      p.on('pageerror', (err) => errors.push(err.message))
    }
    const button = (name, page = staff) => page.getByRole('button', { name, exact: true })
    const modal = staff.getByRole('dialog')
    const snap = (p, label) =>
      p.screenshot({ path: 'output/playwright/portal-sprechzeiten-' + label + '.png', fullPage: true })
    const day = plusDays(calendarDate(), 1)
    try {
      await staff.goto(origin)
      await button('Terminportal').click()
      await staff.getByRole('button', { name: 'Sprechzeiten (0)' }).click()
      assert.ok(await button('Sprechzeit anlegen').isDisabled())
      await button('Besuchsgrund anlegen').click()
      await button('Anlegen').click()
      await modal.getByText('Bitte ausfüllen.').waitFor()
      await modal.getByLabel('Bezeichnung im Portal').fill('Kontrolltermin')
      await modal.getByLabel('Terminart im Kalender').selectOption('Kontrolle')
      await button('Anlegen').click()
      await modal.waitFor({ state: 'detached' })
      await button('Sprechzeit anlegen').click()
      await button('Anlegen').click()
      await modal.getByText('Bitte mindestens einen Wochentag wählen.').waitFor()
      await modal
        .getByLabel(['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'][weekday(day)], { exact: true })
        .check()
      await snap(staff, 'dialog')
      await button('Anlegen').click()
      await modal.waitFor({ state: 'detached' })
      await staff.getByText('72 freie Zeiten').waitFor()
      await snap(staff, 'empfang')
      await staff.getByRole('button', { name: 'Freigaben (72)' }).click()
      assert.equal(await button('Freigabe beenden').count(), 9)
      await button('Freigabe beenden').first().click()
      await staff.getByRole('button', { name: 'Freigaben (71)' }).waitFor()

      await web.goto(origin + '/terminportal/')
      assert.equal(await web.locator('.portal-day').count(), 0)
      await web.getByLabel('Besuchsgrund').selectOption('Kontrolltermin')
      assert.equal(await web.locator('.portal-day').count(), 5)
      assert.equal(await web.locator('.portal-day').first().getByRole('button').count(), 8)
      assert.equal(
        await web.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
        true,
      )
      await snap(web, 'auswahl')
      await button('Weitere Tage anzeigen', web).click()
      assert.equal(await web.locator('.portal-day').count(), 8)
      await web.locator('.portal-day').first().getByRole('button', { name: '09:20 bis 09:40' }).click()
      await web.getByText('Kontrolltermin', { exact: true }).waitFor()
      for (const [key, text] of Object.entries({
        firstName: 'Maja',
        lastName: 'Portalprobe',
        birthDate: '1999-02-02',
        phone: '030 5550199',
      }))
        await web.locator('[name=' + key + ']').fill(text)
      await button('Anfrage senden', web).click()
      await web.getByRole('heading', { name: 'Angefragt' }).waitFor()

      await button('Anfragen aktualisieren').click()
      await staff.getByRole('button', { name: 'Anfragen (1)' }).click()
      await staff.getByText('Kontrolltermin', { exact: false }).first().waitFor()
      await staff.getByRole('button', { name: 'Sprechzeiten (1)' }).click()
      assert.ok(await button('Besuchsgrund beenden').isDisabled())
      await button('Sprechzeit beenden').click()
      await staff.getByRole('button', { name: 'Freigaben (0)' }).waitFor()
      await button('Besuchsgrund beenden').click()
      await staff.getByText('Zuerst einen Besuchsgrund anlegen, danach die passende Sprechzeit.').waitFor()
      assert.deepEqual(errors, [])
    } catch (e) {
      await snap(staff, 'fehler-empfang')
      await snap(web, 'fehler-web')
      throw e
    }
  },
)
