// The standalone website needs only this snapshot, not the application or its API.
import { readdirSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const source = new URL('../../modules/', import.meta.url)
const output = new URL('../../output/website/modules.json', import.meta.url)
const { modules, profiles } = JSON.parse(readFileSync(new URL('../../shared/module-catalog.json', import.meta.url), 'utf8'))
const catalog = {}
const slugs = new Set()
const folders = readdirSync(source, { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort()
for (const folder of folders) {
  const file = new URL(folder + '/manifest.json', source)
  const { id, name, version, description, author, publication, forms, dependencies,
    permissions, explicitAccess, quotaSeries, invoicing } =
    JSON.parse(readFileSync(file, 'utf8'))
  if (id !== folder) throw new Error('Modulkennung passt nicht zum Ordner ' + folder)
  if (!Array.isArray(permissions) || permissions.some(p => !['entries:read', 'entries:write'].includes(p)) ||
      (id === 'paperlesspaper' ? permissions.length || forms.length : !permissions.includes('entries:read'))) {
    throw new Error('Bitte die Darstellung der Zugriffsrechte für ' + folder + ' prüfen.')
  }
  const { slug, category, kind, area, keywords, optional, requirement = '' } = modules[id] ?? {}
  if (!category || !kind || !area || !keywords || !Array.isArray(optional) ||
      optional.some(other => other === id || !folders.includes(other) || dependencies.some(dep => dep.id === other))) {
    throw new Error('Katalogeintrag oder optionale Module prüfen · ' + id)
  }
  if (!slug || slugs.has(slug)) throw new Error('Moduladresse nicht eindeutig für ' + name)
  slugs.add(slug)
  catalog[id] = {
    slug, category, kind, area, keywords, optional, requirement,
    name, version, description, author, license: publication?.license ?? 'Keine Angabe',
    permissions,
    // Default form grants for Behandlung in server/access.ts (syncAccess).
    treatmentAccess: !permissions.length || explicitAccess || quotaSeries ? 'none' : invoicing ? 'service' : 'all',
    forms: forms.map(form => ({ id: form.id, name: form.name, fields: form.fields.map(field => field.label) })),
    dependencies,
  }
}

if (folders.length !== Object.keys(modules).length) throw new Error('Veraltete Modulkennung im Katalog.')
for (const profile of profiles) {
  if (!profile.modules.length || profile.modules.some(id => !catalog[id] ||
      catalog[id].dependencies.some(dep => !profile.modules.includes(dep.id) || catalog[dep.id]?.version !== dep.version))) {
    throw new Error('Fehlende oder abweichende Abhängigkeit im Profil ' + profile.name)
  }
}

const json = JSON.stringify(catalog, null, 2) + '\n'
if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8') !== json) {
    throw new Error('Modulkatalog ist veraltet. Bitte node scripts/website/sync-modules.mjs ausführen.')
  }
} else {
  mkdirSync(new URL(".", output), { recursive: true })
  writeFileSync(output, json)
}
console.log(Object.keys(catalog).length + ' Module im Website-Katalog.')
