import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { moduleManifest, type ModuleInfo } from '../shared/modules'
import type { User } from '../shared/types'
import { workspaceNavigation, type DemoPage, type Page } from './src/workspace-navigation'

const session = { environment: 'test' } as const
const reader: User = {
  id: 'test',
  name: 'Test',
  email: 'test@example.invalid',
  active: true,
  role: 'custom',
  permissions: ['core.patients.read', 'core.calendar.read', 'core.records.read'],
}
const admin: User = {
  ...reader,
  role: 'admin',
  roles: ['admin'],
  permissions: [
    ...reader.permissions!,
    'core.calendar.manage',
    'core.patients.write',
    'core.practice.manage',
    'core.modules.install',
    'core.audit.read',
    'core.documents.read',
    'core.documents.write',
    'core.records.write',
    'core.export.run',
  ],
}
function active(id: string): ModuleInfo {
  const manifest = moduleManifest.parse(JSON.parse(readFileSync('modules/' + id + '/manifest.json', 'utf8')))
  return { ...manifest, installed: true, active: true }
}
type Navigation = ReturnType<typeof workspaceNavigation>
function checkNavigation(nav: Navigation) {
  const entries = [...nav.sections, ...nav.account]
  assert.equal(new Set(entries.map((item) => item.id)).size, entries.length)
  for (const entry of entries) {
    assert.equal(nav.has(entry.id), true)
    assert.equal(nav.resolve(entry.id), entry)
  }
  for (const shortcut of nav.shortcuts) {
    const section = nav.sections.find((item) => item.id === shortcut.id)
    assert.equal(section?.icon, shortcut.icon)
    assert.equal(section?.shortcut, shortcut.label)
  }
}
function unavailable(nav: Navigation, ...ids: Page[]) {
  for (const id of ids) {
    assert.equal(nav.has(id), false, id)
    assert.equal(nav.resolve(id).id, 'home', id)
    assert.ok(!nav.shortcuts.some((link) => link.id === id))
  }
}

test('Rollenwechsel aktualisiert Seiten, Konto, Schnellzugriff und aktive Ansicht gemeinsam', () => {
  const full = workspaceNavigation(admin, [], session)
  checkNavigation(full)
  assert.deepEqual(
    full.account.map((item) => item.id),
    ['audit'],
  )
  assert.ok(!full.sections.some((item) => item.id === 'audit'))
  assert.ok(full.shortcuts.some((item) => item.id === 'portal'))
  assert.equal(full.resolve('documents').label, 'Dokumenteneingang')
  const reduced = workspaceNavigation(reader, [], session)
  checkNavigation(reduced)
  unavailable(reduced, 'documents', 'portal', 'audit', 'overview', 'rehearsal', 'pilot', 'maintenance')
  assert.equal(reduced.resolve('patients').id, 'patients')
  assert.equal(reduced.create, false)
  assert.equal(reduced.manage, false)
  const technical = workspaceNavigation({ ...reader, permissions: [] }, [], session)
  checkNavigation(technical)
  assert.deepEqual(
    technical.sections.map((item) => item.id),
    ['home', 'settings'],
  )
  assert.deepEqual(
    technical.shortcuts.map((item) => item.label),
    ['Kontoeinstellungen'],
  )
  unavailable(technical, 'patients', 'calendar', 'search', 'tasks', 'modules')
})

test('Umgebung, Vertretung, Behandlungsteam und Modulwechsel gelten für alle Navigationswege', () => {
  const modules = [active('physiotherapy')]
  const full = workspaceNavigation(admin, modules, session)
  checkNavigation(full)
  for (const id of ['series', 'kim', 'pilot', 'rehearsal'] as const) assert.ok(full.has(id), id)
  const disabled = workspaceNavigation(
    admin,
    modules.map((m) => ({ ...m, active: false })),
    session,
  )
  unavailable(disabled, 'series')
  unavailable(
    workspaceNavigation({ ...admin, disabledFeatures: ['portal', 'planning'] }, modules, session),
    'portal',
    'planning',
  )
  for (const scope of [{ teamOnly: true }, { coverageOnly: true }]) {
    const scoped = workspaceNavigation({ ...admin, ...scope }, modules, session)
    unavailable(scoped, 'portal', 'planning', 'overview', 'rehearsal', 'pilot')
  }
  unavailable(workspaceNavigation(admin, modules, { environment: 'practice' }), 'kim')
})

test('Die öffentliche Demo öffnet ausschließlich gemeinsame Seiten und gelieferte Vorschauen', () => {
  const view = () => null
  const previews: DemoPage[] = [
    { id: 'quotas', view },
    { id: 'overview', view },
    { id: 'settings', view },
    { id: 'extensions', view },
    { id: 'audit', view },
  ]
  const demo = workspaceNavigation(reader, [], undefined, previews)
  checkNavigation(demo)
  assert.deepEqual(
    demo.sections.map((item) => item.id),
    ['home', 'calendar', 'patients', 'search', 'tasks', ...previews.map((p) => p.id)],
  )
  assert.deepEqual(
    demo.shortcuts.map((item) => item.id),
    ['patients', 'overview', 'settings', 'extensions'],
  )
  assert.deepEqual(demo.account, [])
  for (const { id } of previews) assert.equal(demo.resolve(id).view, view)
  assert.equal(demo.resolve('audit').group, 'Verwaltung')
  unavailable(demo, 'modules', 'series', 'rehearsal', 'maintenance', 'billing', 'portal')
  const guest = workspaceNavigation(admin, [], undefined)
  unavailable(guest, 'settings', 'audit', 'documents', 'overview', 'pilot', 'kim', 'modules')
  assert.equal(guest.create, false)
  assert.equal(guest.manage, false)
  const authenticated = workspaceNavigation(admin, [], session, previews)
  unavailable(authenticated, 'extensions', 'quotas')
  assert.equal(authenticated.resolve('settings').view, undefined)
})
