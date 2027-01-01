import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { createOpenAPI } from 'fumadocs-openapi/server'

const json = file => JSON.parse(readFileSync(file, 'utf8'))
const digest = value => createHash('sha256').update(value).digest('hex')
const { version } = json('../package.json')
const origin = process.env.OPENHEALTH_ZULASSUNG_URL?.trim()
const portal = origin ? new URL(origin) : null
if (portal) {
  assert.ok(['http:', 'https:'].includes(portal.protocol) && portal.href === portal.origin + '/',
    'OPENHEALTH_ZULASSUNG_URL must be a public origin without credentials, path, query or fragment')
}

const schema = Number(readFileSync('../docs/roadmap-stand.md', 'utf8').match(/· Schema (\d+) ·/)?.[1])
assert.equal(schema, 17, 'Review guides for database schema change')
assert.equal(version, '10.0.0-alpha.1', 'Review guides for application release')
const groups = []
const documents = new Map()
const manifest = '../modules/manifest.schema.json'
documents.set(manifest, json('../modules/manifest.schema.json'))
const filenames = dir => readdirSync(dir).filter(f => /^openapi-.*\.json$/.test(f)).sort()
assert.deepEqual(filenames('../server'), filenames('reference'), 'Review the OpenAPI contract inventory')
const slugMap = {
  'get /modules/{id}/quota-board': 'listQuotas',
  'post /modules/{id}/quota-board/search': 'searchQuotas',
  'get /modules/{id}/patients/{patientId}/quota-drafts/{quotaId}/{form}': 'getQuotaDraft',
  'put /modules/{id}/patients/{patientId}/quota-drafts/{quotaId}/{form}': 'saveQuotaDraft',
  'post /modules/{id}/patients/{patientId}/entries': 'writeQuotaEntry',
}

function translate(obj, pointers, path = '') {
  for (const [k,v] of Object.entries(obj)) {
    const key = path + '/' + k.replaceAll('~','~0').replaceAll('/','~1')
    if (typeof v === 'string' && ['description','title','summary'].includes(k)) {
      assert.ok(pointers[key], 'Missing translation for ' + key)
      obj[k] = pointers[key]
    } else if (v && typeof v === 'object') translate(v, pointers, key)
  }
}

for (const filename of filenames('reference')) {
  const doc = json('../server/' + filename)
  const { hash, english } = json('reference/' + filename)
  assert.equal(digest(JSON.stringify(doc)), hash, 'Review translations and examples for ' + filename)
  translate(doc, english)
  documents.set(filename, doc)
}

// Only resolve checked-in inputs. Keep each variant of a shared URL in its own contract.
function expand(value, file, stack = []) {
  if (!value || typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map(item => expand(item, file, stack))
  if (value.$ref) {
    const [external, fragment = ''] = value.$ref.split('#')
    const target = external || file
    const key = target + '#' + fragment
    assert.ok(documents.has(target) && !stack.includes(key), 'Unknown or cyclic reference ' + key)
    const result = fragment.split('/').slice(1).reduce((obj, part) => {
      const field = part.replaceAll('~1','/').replaceAll('~0','~')
      assert.ok(Object.hasOwn(obj, field), 'Missing reference ' + key)
      return obj[field]
    }, documents.get(target))
    const { $ref, ...siblings } = value
    return { ...expand(result, target, [...stack, key]), ...expand(siblings, file, stack) }
  }
  return Object.fromEntries(Object.entries(value).map(([k,v]) => [k, expand(v, file, stack)]))
}

// Fill description-only REST errors without overwriting record-specific conflicts.
const errors = documents.get('openapi-pilot.json').components.responses
const defaults = { 400: errors.Invalid, 409: errors.Conflict, 422: errors.Invalid }
const input = {}
const routes = new Set()
for (const [filename, document] of documents) {
  if (filename === manifest) continue
  const group = filename.slice('openapi-'.length, -5)
  const doc = expand(document, filename)
  groups.push({ id: group, ...doc.info })
  for (const [path, item] of Object.entries(doc.paths)) {
    // Aliases such as /modules/preview are published under the original operation.
    if (document.paths[path].$ref) { delete doc.paths[path]; continue }
    for (const [method, operation] of Object.entries(item)) {
      if (!operation.responses) continue
      for (const [status, response] of Object.entries(operation.responses)) {
        if (!response.content && defaults[status]) {
          response.content = expand(defaults[status].content, 'openapi-pilot.json')
        }
        if (defaults[status]) {
          const schema = response.content['application/json'].schema
          for (const variant of schema.oneOf ?? [schema]) {
            assert.ok(variant.required.includes('error') && variant.required.includes('code'))
            if (status !== '409') assert.equal(variant.properties.code.const, 'validation_error')
          }
        }
      }
      operation.operationId ??= group === 'quota' && slugMap[method + ' ' + path]
      assert.match(operation.operationId, /^[A-Za-z][A-Za-z0-9]+$/)
      const route = group + '/' + operation.operationId
      assert.ok(!routes.has(route), 'Duplicate route ' + route)
      routes.add(route)
    }
  }
  input[group] = doc
}

const pages = await createOpenAPI({ input }).staticSource({ groupBy: entry => entry.schemaId })
const operations = pages.files.filter(file => file.type === 'page').map(({ path, data }) => {
  const [group, slug] = path.slice(0,-4).split('/')
  const [item] = data.getOpenAPIPageProps().operations
  const route = input[group].paths[item.path]
  const op = route[item.method]
  assert.equal(slug, op.operationId)
  assert.ok(routes.delete(group + '/' + slug))
  const permissions = [...(op['x-required-permissions'] ?? [])]
  if (group === 'quota') {
    permissions.push('core.patients.read', 'core.records.read')
    if (!item.path.includes('quota-board')) permissions.push('core.records.write')
  }
  return {
    group, slug, title: data.title, description: data.description || '',
    method: item.method.toUpperCase(), endpoint: input[group].servers[0].url + item.path,
    requiresSession: op.security?.length !== 0,
    permissions, parameters: [...(route.parameters ?? []), ...(op.parameters ?? [])],
    body: op.requestBody ?? null, responses: op.responses,
  }
})
assert.equal(routes.size, 0)
assert.equal(groups.length, 15, 'Review the contract count in the API overview')
assert.equal(operations.length, 109, 'Review the operation count in the API overview')
assert.equal(operations.filter(o => o.endpoint.endsWith('/{patientId}/entries')).length, 3)
mkdirSync('.generated', { recursive: true })
writeFileSync('.generated/reference.json', JSON.stringify({ groups, operations }))
console.log(groups.length, 'contracts,', operations.length, 'operations')

const downloads = resolve('public/downloads')
mkdirSync(downloads, { recursive: true })
// Keep generated files from a pre-migration checkout out of the public tree.
const previousCases = 'content/docs/germany/hmv-cases.mdx'
if (existsSync(previousCases)) renameSync(previousCases, '.generated/hmv-cases.mdx')
for (const suffix of ['certification.md', 'pruefregister.csv', 'einreichung.md', 'pruefakte.md',
  'einzelprotokolle.md', 'modulfelder.csv', 'dmp-nachweis.md', 'dmp-faelle.csv']) {
  const name = 'germany-' + suffix
  if (existsSync(join(downloads, name))) renameSync(join(downloads, name), join('.generated', name))
}

// Publish only the archives from this successful run, never the entire output directory.
execFileSync(process.execPath, ['scripts/interfaces.mjs'], { cwd: '..', stdio: 'inherit' })
const interfaces = resolve('../output/interfaces')
const report = json(join(interfaces, 'status.json'))
for (const name of readdirSync(downloads)) {
  if (/^openhealth-[a-z]+-[\d.]+\.tgz$/.test(name)) rmSync(join(downloads, name))
}
for (const { archive, sha256 } of report.packages) {
  assert.match(archive, /^openhealth-[a-z]+-[\d.]+\.tgz$/)
  assert.equal(digest(readFileSync(join(interfaces, archive))), sha256)
  copyFileSync(join(interfaces, archive), join(downloads, archive))
}
copyFileSync(join(interfaces, 'status.json'), join(downloads, 'interfaces.json'))

// Build exactly the official kit, including its source, schemas and license files.
const temp = mkdtempSync(join(tmpdir(), 'openhealth-docs-'))
try {
  const kit = join(temp, 'kit')
  execFileSync(process.execPath, ['scripts/sdk-kit.mjs', kit], { cwd: '..', stdio: 'inherit' })
  const archive = 'openhealth-sdk-' + version + '.zip'
  const staged = join(temp, archive)
  // Keep the published checksum stable across rebuilds of the same kit.
  const files = Object.keys(json(join(kit, 'checksums.json'))).concat('checksums.json').sort()
  for (const file of files) utimesSync(join(kit, file), 946684800, 946684800)
  execFileSync('zip', ['-qX', staged, ...files], { cwd: kit, env: { ...process.env, TZ: 'UTC' } })
  const bytes = readFileSync(staged)
  writeFileSync(join(downloads, archive), bytes)
  writeFileSync('.generated/release.json', JSON.stringify({ version, schema, archive, sha256: digest(bytes), portal: portal?.href ?? '' }))
} finally {
  rmSync(temp, { recursive: true, force: true })
}
