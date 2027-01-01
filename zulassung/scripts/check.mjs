import { functions as kvdtFunctions } from '../lib/kvdt.mjs'
import { kvdtFiles } from './kvdt.mjs'
import { dossier, workingFiles } from './akte.mjs'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { germanyFiles, prescriptionCases } from './germany.mjs'
import { inventory, csv } from './inventory.mjs'
import { origin as base, developerDocs, repository } from '../lib/site.mjs'

const read = (file) => readFileSync(file, 'utf8')
const release = JSON.parse(read('../package.json'))
const packages = inventory(release, readFileSync('../package-lock.json'))
assert.deepEqual(JSON.parse(read('generated/inventory.json')), packages)
assert.equal(read('out/downloads/abhaengigkeiten.csv'), csv(packages))
const sitemap = read('out/sitemap.xml')
const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => {
  assert.ok(url.startsWith(base + '/'))
  return new URL(url).pathname
})
const pages = new Map()
const search = read('out/search.json')
assert.equal(JSON.parse(search).type, 'advanced')

for (const path of paths) {
  assert.ok(path.endsWith('/') && !pages.has(path), 'Invalid or duplicate URL ' + path)
  const html = read('out' + path + 'index.html')
  assert.ok(html.includes('rel="canonical" href="' + base + path + '"'), 'Canonical mismatch ' + path)
  assert.ok(html.includes('<html lang="de"'))
  assert.ok(html.includes('aria-current="page" href="' + path + '"'), 'Inactive navigation ' + path)
  const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1]
  assert.ok(
    article?.includes('<h1') && article.includes('Nur synthetische Daten'),
    'Missing static article ' + path,
  )
  if (path !== '/')
    assert.ok(
      search.includes('"page_id":' + JSON.stringify(path.slice(0, -1))),
      'Missing search page ' + path,
    )
  if (path.startsWith('/germany/')) {
    assert.match(html, /<article\b[^>]*lang="de"/)
    const sections = article.match(/<details class="guide-section"><summary><h2 id="/g)
    assert.ok(sections && sections.length === article.match(/<h2\b/g)?.length, 'Unfolded section ' + path)
    assert.equal(
      article.match(/<td\b/g)?.length,
      article.match(/<td\b[^>]*data-label="[^"]+"/g)?.length,
      path,
    )
    assert.doesNotMatch(
      article,
      /Use synthetic data only|Download the|Private evidence log|Physiotherapy pilot|Build your first module|Follow a request/,
    )
  }

  pages.set(path, html)
}
const guides = readdirSync('content/docs', { recursive: true }).filter((file) => file.endsWith('.mdx'))
assert.equal(paths.length, guides.length)
assert.ok(pages.get('/').includes('href="/germany/?status=offen#pruefpunkte"'))
assert.ok(pages.get('/abhaengigkeiten/').includes('href="/downloads/abhaengigkeiten.csv"'))
const worksheet = 'germany-certification.md'
const checklist = read('out/downloads/' + worksheet)
const filesDE = germanyFiles(release.version, (review) => {
  assert.deepEqual(JSON.parse(read('generated/review.json')), review)
})
const checks = [...checklist.matchAll(/^#### ([A-Z]\d+)$/gm)].map(([, id]) => id)
for (const [file, contents] of Object.entries(filesDE)) {
  assert.equal(read('out/downloads/' + file), contents, 'Stale download ' + file)
  assert.ok(pages.get('/germany/').includes('href="/downloads/' + file + '"'))
}
assert.deepEqual(
  [...filesDE['germany-pruefregister.csv'].matchAll(/^"([A-Z]\d+)";/gm)].map((m) => m[1]),
  checks,
)
assert.equal(filesDE['germany-einreichung.md'].match(/^- \[ \] \[[A-Z]\d+\]/gm)?.length, 81)
assert.equal(checks.length, 81)
assert.equal(filesDE['germany-pruefregister.csv'].match(/germany-einzelprotokolle\.md/g)?.length, 72)
const moduleFields = filesDE['germany-modulfelder.csv']
const fieldPaths = readdirSync('../modules', { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .flatMap((d) => {
    const raw = readFileSync('../modules/' + d.name + '/manifest.json')
    const manifest = JSON.parse(raw)
    const digest = createHash('sha256').update(raw).digest('hex')
    return manifest.forms.flatMap((form) =>
      form.fields.map((field) => {
        const key = [d.name, form.id, field.id].join('/')
        const row = moduleFields.split('\r\n').find((line) => line.includes(';"' + key + '";'))
        assert.ok(row?.includes(';"' + digest + '";') && row.endsWith(';"Ausstehend"'), key)
        return key
      }),
    )
  })
assert.equal(new Set(fieldPaths).size, fieldPaths.length)
assert.equal(moduleFields.match(/;"Ausstehend"\r?$/gm)?.length, fieldPaths.length)
assert.deepEqual(
  [...filesDE['germany-einzelprotokolle.md'].matchAll(/^### ([A-Z]\d+) · ✓/gm)].map((m) => m[1]),
  ['Z3', 'Z4', 'K1', 'K3', 'R3', 'S4', 'D4', 'G4'],
)
assert.equal(filesDE['germany-dmp-faelle.csv'].match(/^"E\d+";/gm)?.length, 94)
assert.equal(filesDE['germany-dmp-faelle.csv'].match(/;"Ausstehend"\r?$/gm)?.length, 94)
assert.equal(filesDE['germany-dmp-nachweis.md'].match(/^### .*\.xsd ·/gm)?.length, 30)
assert.equal(
  filesDE['germany-pruefregister.csv'].match(
    /^"E(?:[1-9]|1[0-4])";.*?"◐ Teilweise";.*?germany-dmp-nachweis\.md/gm,
  )?.length,
  14,
)
assert.ok(pages.get('/germany/').includes(checks.length + ' Prüfpunkte'))
assert.equal(paths.filter((path) => path.startsWith('/germany/')).length, 19)
assert.equal(pages.get('/germany/kbv/').match(/<td data-label="Nr\.">\d+<\/td>/g)?.length, 15)
assert.equal(read('content/docs/germany/hmv-cases.mdx'), prescriptionCases())
assert.equal(new Set([...checklist.matchAll(/^\| (P[123]-\d+) \|/gm)].map((m) => m[1])).size, 39)
assert.equal(checklist.match(/\[Einzeltest\]\(https:.*?\) · \[Befund\]\(https:/g)?.length, 39)
assert.equal(new Set([...checklist.matchAll(/^\| (PF\d{2}\.\d+) \|/gm)].map((m) => m[1])).size, 23)
assert.match(checklist, /## Internes Nachweisregister/)
for (const slug of [
  'produktgrenze',
  'zulassungsakte',
  'kvdt-antrag',
  'kvdt-katalog',
  'kvdt-zugaenge',
  'kvdt-ti',
  'kvdt-sichtpruefung',
  'regelwerke',
  'qms',
  'qualitaetsprozesse',
  'risikomanagement',
  'produktakte',
  'marktbeobachtung',
  'audit',
  'vorlagen',
  'planung',
  'einreichung',
  'sicherheitskonzept',
  'datenschutz',
  'deployment',
  'teststrategie',
  'abhaengigkeiten',
]) {
  assert.ok(checklist.includes('id="' + slug + '"'), 'Missing handbook chapter ' + slug)
}
assert.doesNotMatch(
  checklist,
  /<Inventory|<KvdtRegister|<SystemPaths|docs\.openhealth\.whatifthis\.works\/(?:germany|downloads\/germany)/,
)
for (const term of ['KVDT', 'eArztbrief', 'eHKS', 'HÄVG', 'Prüffall 06', 'eAU', 'Konformitätsbewertung']) {
  assert.ok(checklist.includes(term) && search.includes(term), term)
}
assert.equal(new Set(checks).size, checks.length)
assert.deepEqual(
  [...checklist.matchAll(/^\| ([A-Z]\d+) \| [^|]+ \| Ausstehend \|/gm)].map(([, id]) => id),
  checks,
)
assert.doesNotMatch(checklist, /^---$|<a href=|^- \[x\]|\]\(\//im)
for (const [, id] of checklist.matchAll(/\]\(#([^)]+)\)/g))
  assert.ok(checklist.includes('id="' + id + '"'), id)
const germany = pages.get('/germany/')
assert.ok(germany.includes('href="/downloads/' + worksheet + '"') && search.includes('Heilmittel'))
assert.equal(germany.match(/data-review="/g)?.length, checks.length)
for (const id of checks) {
  assert.ok(germany.includes('id="' + id.toLowerCase() + '"'), id)
  assert.ok(search.includes('#' + id.toLowerCase() + '"'), 'Unindexed finding ' + id)
}
for (const slug of JSON.parse(read('content/docs/germany/meta.json')).pages) {
  if (slug === 'index' || slug.startsWith('---')) continue
  const path = '/germany/' + slug + '/'
  assert.ok(pages.has(path) && germany.includes('href="' + path + '"'), path)
  assert.ok(search.includes('"page_id":' + JSON.stringify(path.slice(0, -1))), 'Missing search page ' + path)
}
const officialOrigins = new Set([
  'https://www.haev.de',
  'https://www.haevg.de',
  'https://docs.haevg-rz.de',
  'https://www.gkv-heilmittel.de',
  'https://www.gesetze-im-internet.de',
  'https://www.bfarm.de',
  'https://www.g-ba.de',
  'https://www.gkv-datenaustausch.de',
  'https://www.gkv-spitzenverband.de',
  'https://www.ina.gematik.de',
  'https://fachportal.gematik.de',
  'https://www.kbv.de',
  'https://update.kbv.de',
  'https://zertifizierungsportal2.kbv.de',
  'https://eur-lex.europa.eu',
  'https://health.ec.europa.eu',
  'https://digital-strategy.ec.europa.eu',
  'https://www.iso.org',
  'https://gemspec.gematik.de',
  'https://www.bundesfinanzministerium.de',
])

let links = 0
for (const [path, html] of pages) {
  for (const [, tag, value] of html.matchAll(/<(a|img|script|link)\b[^>]*?\s(?:href|src)="([^"]*)"/g)) {
    const url = new URL(value, base + path)
    if (url.origin !== base) {
      assert.ok(tag === 'a' && url.protocol === 'https:', 'Unexpected resource ' + value)
      if (url.origin === developerDocs) {
        assert.ok(url.pathname === '/' || url.pathname.startsWith('/api/'), 'Old handbook URL ' + value)
        continue
      }
      if (url.href === repository || !path.startsWith('/germany/')) continue
      if (officialOrigins.has(url.origin)) continue
      if (
        url.origin === 'https://github.com' &&
        /^\/whatifthisworks\/openhealth\/(?:blob\/[a-f0-9]{40}\/.+|tree\/[a-f0-9]{40}|actions\/runs\/\d+)$/.test(
          url.pathname,
        )
      )
        continue
      if (
        [
          'https://tomedo.de/praxissoftware/',
          'https://sovdwaer.de/abrechnung',
          'https://sovdwaer.de/patienten-rezeptverwaltung',
        ].includes(url.href)
      )
        continue

      assert.fail('Unexpected reference on ' + path + ': ' + value)
    }
    const target = decodeURIComponent(url.pathname)
    if (pages.has(target)) {
      if (url.hash)
        assert.ok(
          pages.get(target).includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'),
          path + ' → ' + value,
        )
    } else {
      assert.ok(!target.endsWith('/') && existsSync('out' + target), path + ' → ' + target)
    }
    links++
  }
}

for (const record of kvdtFunctions) {
  if (record.note) assert.ok(pages.has(record.guide), record.id)
}
const filesQM = { ...workingFiles(), ...kvdtFiles() }
const records = dossier()
assert.deepEqual(JSON.parse(read('generated/akte.json')), records)
assert.ok(records.length >= 37 && records.some(record => record.profile === 'Basis'))
for (const record of records) {
  assert.ok(pages.has(record.url), record.url)
  assert.ok(checklist.includes(record.title) && search.includes(record.title), record.title)
}
for (const [file, contents] of Object.entries(filesQM)) {
  assert.equal(read('out/downloads/' + file), contents, 'Stale working file ' + file)
}
for (const [file, count] of [['kbv-themen.csv', 15], ['qms-abgleich.csv', 13], ['zulassungsakte.csv', records.length]]) {
  assert.equal(filesQM[file].match(/"Ungeklärt"/g)?.length, count)
}
const downloads = [...Object.keys(filesDE), ...Object.keys(filesQM), 'abhaengigkeiten.csv'].sort()
for (const file of downloads) {
  assert.ok(pages.get('/downloads/').includes('href="/downloads/' + file + '"'), file)
}
for (const entry of readdirSync('out', { recursive: true, withFileTypes: true })) {
  if (entry.isDirectory()) continue
  const path = join(entry.parentPath, entry.name)
  assert.ok(
    entry.isFile() &&
      (downloads.some((file) => path === 'out/downloads/' + file) ||
        /\.(html|txt|css|js|woff2|svg|json|xml)$/.test(path)),
    path,
  )
  assert.doesNotMatch(path, /(?:^|\/)(?:\.|backups\/|node_modules\/|output\/)/)
  if (path.endsWith('.json')) assert.equal(path, 'out/search.json')
}
assert.deepEqual(readdirSync('public/downloads').sort(), downloads)
console.log(
  paths.length,
  'Seiten,',
  links,
  'lokale Verweise,',
  checks.length,
  'Prüfpunkte,',
  downloads.length,
  'Downloads',
)
