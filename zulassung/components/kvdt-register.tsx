'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'
import { functions, positions, fieldTypes } from '@/lib/kvdt.mjs'
import './kvdt.css'

const records = [...new Set(positions.map((entry) => entry.record))]
const kinds = [...new Set(functions.map((entry) => entry.kind))]
const limit = 12

export function KvdtRegister() {
  const [fields, setFields] = useState(false)
  const [filter, setFilter] = useState('')
  const [query, setQuery] = useState('')
  const [size, setSize] = useState(limit)
  const normalized = query.trim().toLowerCase()
  function reset(next: boolean) {
    setFields(next)
    setSize(limit)
    setFilter('')
    setQuery('')
  }
  const rows = fields
    ? positions.filter(
        (row) =>
          (!filter || row.record === filter) &&
          [row.id, row.record, row.path, fieldTypes[row.kind as keyof typeof fieldTypes]].some((text) =>
            text.toLowerCase().includes(normalized),
          ),
      )
    : functions.filter(
        (row) =>
          (!filter || row.kind === filter) &&
          [row.id, row.topic, row.exercise, row.note].some((text) => text.toLowerCase().includes(normalized)),
      )
  return (
    <section className="not-prose kvdt" aria-label="KVDT-Register">
      <div className="kvdt-tools">
        <div role="group" aria-label="Verzeichnis">
          <button type="button" aria-pressed={!fields} onClick={() => reset(false)}>
            Funktionen · {functions.length}
          </button>
          <button type="button" aria-pressed={fields} onClick={() => reset(true)}>
            Feldpositionen · {positions.length}
          </button>
        </div>
        <div className="kvdt-search">
          <label>
            {fields ? 'Feldkennung oder Satzart' : 'Kennung oder Arbeitsbereich'}
            <input
              type="search"
              value={query}
              placeholder={fields ? 'z. B. 0226' : 'z. B. P2-67 oder Psychotherapie'}
              onChange={(e) => {
                setQuery(e.target.value)
                setSize(limit)
              }}
            />
          </label>
          <label>
            {fields ? 'Satzart' : 'Pflichtart'}
            <select
              value={filter}
              onChange={(e) => {
                setFilter(e.target.value)
                setSize(limit)
              }}
            >
              <option value="">Alle</option>
              {(fields ? records : kinds).map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="kvdt-count">
          <span aria-live="polite">
            {Math.min(rows.length, size)} von {rows.length} Treffern
          </span>
          <a download href={fields ? '/downloads/kvdt-felder.csv' : '/downloads/kvdt-funktionen.csv'}>
            <Download size={16} aria-hidden /> {fields ? 'Alle Feldpositionen' : 'Alle Funktionen'} als CSV
          </a>
        </div>
      </div>
      <ul aria-label="Fundstellen">
        {rows.slice(0, size).map((row) => {
          const field = 'record' in row
          return (
            <li key={field ? row.record + '-' + row.position : row.id}>
              <div className="kvdt-label">
                <strong>{field ? 'FK ' + row.id : row.id}</strong>
                <span>{field ? row.record + ' · Nr. ' + row.position : row.kind}</span>
                <a href={row.url} aria-label={row.id + ' im Original auf Seite ' + row.page}>
                  S. {row.page} ↗
                </a>
              </div>
              {field ? (
                <p>
                  <b>{row.path}</b> · {fieldTypes[row.kind as keyof typeof fieldTypes]} ({row.kind}) ·
                  Vorkommen {row.count}
                </p>
              ) : (
                <p>
                  <b>{row.topic}</b> · {row.exercise}
                </p>
              )}
              {!field && row.note && (
                <p className="kvdt-note">
                  {row.note} <a href={row.guide}>Zur Anleitung</a>
                </p>
              )}
            </li>
          )
        })}
      </ul>
      {rows.length > size && (
        <button type="button" onClick={() => setSize(size + limit)}>
          Weitere Treffer
        </button>
      )}
      {rows.length === 0 && <p>Keine passende Fundstelle. Schreibweise und Filter prüfen.</p>}
      {(filter || query || size > limit) && (
        <button type="button" onClick={() => reset(fields)}>
          Filter zurücksetzen
        </button>
      )}
    </section>
  )
}
