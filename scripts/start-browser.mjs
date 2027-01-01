import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { calendarDate } from '../shared/dates.ts'
import { testServer } from '../server/testing.ts'
import { testProvider } from '../server/test-provider.ts'

const button = (scope, name) => scope.getByRole('button', { name, exact: true })
const start = (page) => page.getByRole('main', { name: 'Startseite', exact: true })
const nav = (page) => page.getByRole('navigation', { name: 'Hauptnavigation' })

test(
  'Startseite · Tagesplan, Sichtschutz, Aufgaben, Aktenzugriff und getrenntes Technikkonto',
  { timeout: 90000 },
  async (t) => {
    const { url, login } = await testServer(t, false, testProvider, true)
    const owner = await login()
    const origin = new URL(url).origin
    async function send(path, body, method = body ? 'POST' : 'GET') {
      const response = await fetch(url + path, {
        method,
        headers: { ...owner, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!response.ok) assert.fail(path + ' ' + (await response.text()))
      return response.json()
    }
    const { user } = await send('/me')
    const keycloakId = randomUUID()
    await send('/users', {
      name: 'Technik Nord',
      email: keycloakId + '@example.invalid',
      keycloakId,
      roles: ['technical'],
    })
    const title = 'Aufnahmebogen prüfen'
    await send(
      '/workflows/new',
      { name: 'Erstaufnahme', event: 'patient.created', title, delay: 0, assignee: user.id, active: true },
      'PUT',
    )
    const patient = await send('/patients', { firstName: 'Nora', lastName: 'West', birthDate: '1992-04-04' })
    await send('/appointments', {
      patientId: patient.id,
      userId: user.id,
      date: calendarDate(),
      start: '09:45',
      end: '10:15',
      room: 'Raum 2',
      type: 'Behandlung',
      status: 'arrived',
      notes: 'Vertraulicher Terminvermerk',
    })
    const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
    const browser = await chromium.launch({
      channel: process.env.BROWSER_CHANNEL || undefined,
      headless: true,
    })
    t.after(() => browser.close())
    const errors = []
    async function station(headers) {
      const page = await browser.newPage({ locale: 'de-DE', viewport: { width: 1366, height: 900 } })
      const [name, value] = headers.cookie.split('=')
      await page
        .context()
        .addCookies([{ name, value, url: origin + '/', httpOnly: true, sameSite: 'Strict' }])
      page.setDefaultTimeout(7500)
      const requests = []
      page.on('request', (req) => requests.push(new URL(req.url()).pathname))
      page.on('pageerror', (err) => errors.push(err.message))
      await page.goto(origin)
      await start(page).waitFor()
      return { page, requests }
    }
    const { page, requests } = await station(owner)
    const home = start(page)
    const slot = home.locator('.start-slot').filter({ hasText: 'Nora West' })
    await home.getByRole('heading', { level: 2, name: /Tagesplan/ }).waitFor()
    await home.getByRole('heading', { level: 2, name: /Meine Aufgaben/ }).waitFor()
    await slot.waitFor()
    await home.getByText(title, { exact: true }).waitFor()
    assert.match(await slot.innerText(), /09:45/)
    assert.doesNotMatch(await home.innerText(), /Vertraulicher Terminvermerk/)
    assert.ok(requests.includes('/api/v1/desk/overview'))
    assert.ok(!requests.includes('/api/v1/appointments'))

    for (const name of ['Neuer Termin', 'Neuer Patient']) {
      await button(home, name).press('Enter')
      const dialog = page.getByRole('dialog', { name, exact: true })
      await dialog.waitFor()
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'hidden' })
    }
    await button(home, 'Namen ausblenden').click()
    await button(home, 'Namen einblenden').waitFor()
    assert.doesNotMatch(await home.innerHTML(), /Nora|West|Aufnahmebogen prüfen/)
    await button(home, 'Namen einblenden').click()
    await slot.waitFor()
    const complete = home.getByRole('button', { name: /Aufgabe erledigen/ })
    await complete.click()
    const undo = button(page, 'Rückgängig')
    await undo.waitFor()
    assert.deepEqual((await send('/desk/overview')).tasks, [])
    await undo.click()
    await home.getByText(title, { exact: true }).waitFor()
    assert.deepEqual(
      (await send('/desk/overview')).tasks.map((task) => task.title),
      [title],
    )

    await page.setViewportSize({ width: 320, height: 640 })
    await page.locator('aside').waitFor({ state: 'detached' })
    await slot.waitFor()
    const overflow = await page
      .locator('html,.shell,main,.topbar,.page,.start-slot')
      .evaluateAll((nodes) =>
        nodes.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.className || el.tagName),
      )
    assert.deepEqual(overflow, [])
    await page.setViewportSize({ width: 1366, height: 900 })
    await button(home, 'Kalender öffnen').click()
    await page.getByRole('main', { name: 'Kalender', exact: true }).waitFor()
    await button(nav(page), 'Startseite').click()
    await slot.click()
    await page.getByRole('heading', { level: 1, name: 'Nora West' }).waitFor()
    await page.locator('.record .record-tabs').waitFor()

    // Keep the old /users response in memory while the session loses access to the open record.
    const refreshRole = () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
    await page.route(
      '**/api/v1/me',
      async (route) => {
        const response = await route.fetch()
        const current = await response.json()
        await route.fulfill({
          response,
          json: {
            ...current,
            user: {
              ...current.user,
              roles: ['technical'],
              role: 'technical',
              roleNames: ['Technik'],
              permissions: [],
            },
          },
        })
      },
      { times: 1 },
    )
    await refreshRole()
    await home.waitFor()
    await button(home, 'Kontoeinstellungen').waitFor()
    assert.deepEqual(await nav(page).getByRole('button').allTextContents(), ['Startseite', 'Einstellungen'])
    assert.doesNotMatch(await home.innerText(), /Nora West|Patientenliste|Neuer Patient|Neuer Termin/)
    const palette = page.getByRole('dialog', { name: 'Suche und Befehle' })
    await page.keyboard.press('Control+k')
    await palette.getByRole('option', { name: /Einstellungen/ }).waitFor()
    assert.deepEqual(await palette.locator('[role="option"] span').allTextContents(), [
      'Startseite',
      'Einstellungen',
    ])
    await page.keyboard.press('Escape')
    // Regranting access must not reopen the previous person's record.
    await refreshRole()
    await button(nav(page), 'Patienten').waitFor()
    await button(home, 'Patientenliste').waitFor()
    assert.equal(await button(nav(page), 'Startseite').getAttribute('aria-current'), 'page')

    const tech = await station(await login(keycloakId))
    await tech.page.waitForLoadState('networkidle')
    assert.doesNotMatch(
      await start(tech.page).innerText(),
      /Nora West|Aufnahmebogen prüfen|Neuer Patient|Neuer Termin/,
    )
    assert.deepEqual(
      tech.requests.filter((path) => /^\/api\/v1\/(desk|patients|appointments|today)(\/|$)/.test(path)),
      [],
    )
    await button(nav(tech.page), 'Einstellungen').click()
    await tech.page.getByRole('main', { name: 'Einstellungen', exact: true }).waitFor()
    await tech.page.waitForLoadState('networkidle')
    // Stop background polls before the test server drops its private schema.
    await browser.close()
    assert.deepEqual(errors, [])
  },
)
