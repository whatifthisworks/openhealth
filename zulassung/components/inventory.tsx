'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Download, Search } from 'lucide-react'
import inventory from '../generated/inventory.json'
import './inventory.css'

const { entries, license, version } = inventory
const pageSize = 10
const licenses = [...new Set(entries.map((item) => item.license))].sort()
const directCount = entries.filter((item) => item.direct).length
const checkLicense = (text: string) => /^(Angabe fehlt|SEE LICENSE|UNLICENSED)/i.test(text)

export function Inventory() {
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState('')
  const [relation, setRelation] = useState('')
  const [licenseFilter, setLicenseFilter] = useState('')
  const [page, setPage] = useState(0)

  const term = query.trim().toLowerCase()
  const results = entries.filter((item) => {
    if (relation && item.direct !== (relation === 'direct')) return false
    if (scope === 'runtime' && !item.runtime) return false
    if (scope === 'development' && !item.development) return false
    if (scope === 'optional' && !item.optional) return false
    if (licenseFilter === 'review' && !checkLicense(item.license)) return false
    if (licenseFilter && licenseFilter !== 'review' && licenseFilter !== item.license) return false
    return [item.name, item.version, item.license].some((value) => value.toLowerCase().includes(term))
  })
  const start = page * pageSize
  const end = Math.min(start + pageSize, results.length)

  function reset() {
    setQuery('')
    setScope('')
    setRelation('')
    setLicenseFilter('')
    setPage(0)
  }

  return (
    <section className="oh-inventory not-prose" aria-label="npm-Abhängigkeiten">
      <header>
        <div>
          <strong>OpenHealth {version}</strong> · {license}
          <small>
            {directCount} direkte und {entries.length - directCount} transitive Abhängigkeiten
          </small>
        </div>
        <a href="/downloads/abhaengigkeiten.csv" download>
          <Download size={15} aria-hidden /> Alle als CSV
        </a>
      </header>
      <div className="oh-filters" onChange={() => setPage(0)}>
        <label>
          <Search size={16} aria-hidden />
          <input
            type="search"
            aria-label="Paket, Version oder Lizenz"
            placeholder="Paket, Version oder Lizenz"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <select
          aria-label="Abhängigkeit"
          value={relation}
          onChange={(event) => setRelation(event.target.value)}
        >
          <option value="">Alle Pakete</option>
          <option value="direct">Direkt</option>
          <option value="transitive">Transitiv</option>
        </select>
        <select aria-label="Einsatz" value={scope} onChange={(event) => setScope(event.target.value)}>
          <option value="">Alle Bereiche</option>
          <option value="runtime">Laufzeit</option>
          <option value="development">Entwicklung</option>
          <option value="optional">Optional</option>
        </select>
        <select
          aria-label="Lizenz"
          value={licenseFilter}
          onChange={(event) => setLicenseFilter(event.target.value)}
        >
          <option value="">Alle Lizenzen</option>
          <option value="review">Fehlend oder zu klären</option>
          {licenses.map((text) => (
            <option key={text}>{text}</option>
          ))}
        </select>
      </div>
      <div className="oh-result-info">
        <span role="status">
          {results.length ? `${start + 1}–${end} von ${results.length}` : 'Keine Treffer'}
        </span>
        {(query || relation || scope || licenseFilter) && (
          <button type="button" onClick={reset}>
            Filter zurücksetzen
          </button>
        )}
      </div>
      {results.length > 0 && (
        <table aria-label="Paketversionen und Lizenzangaben">
          <thead>
            <tr>
              <th scope="col">Paket</th>
              <th scope="col">Lizenz</th>
              <th scope="col">Einsatz</th>
            </tr>
          </thead>
          <tbody>
            {results.slice(start, end).map((item) => (
              <tr key={item.path}>
                <th scope="row">
                  {item.name}
                  <small>
                    {item.version} · {item.direct ? 'direkt' : 'transitiv'}
                  </small>
                  {item.path !== 'node_modules/' + item.name && <small>{item.path}</small>}
                </th>
                <td className={checkLicense(item.license) ? 'oh-license-note' : undefined}>{item.license}</td>
                <td>
                  {item.development ? 'Entwicklung' : 'Laufzeit'}
                  {item.optional && (
                    <small>{item.development && item.runtime ? 'Laufzeit optional' : 'optional'}</small>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {results.length > pageSize && (
        <div className="oh-paging">
          <button type="button" disabled={!page} onClick={() => setPage(page - 1)}>
            <ChevronLeft size={16} aria-hidden /> Zurück
          </button>
          <span>
            Seite {page + 1} von {Math.ceil(results.length / pageSize)}
          </span>
          <button type="button" disabled={end === results.length} onClick={() => setPage(page + 1)}>
            Weiter <ChevronRight size={16} aria-hidden />
          </button>
        </div>
      )}
    </section>
  )
}
