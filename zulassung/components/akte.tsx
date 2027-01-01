'use client'

import { useState, useSyncExternalStore } from 'react'
import { Download, Plus, Check } from 'lucide-react'
import dossier from '@/generated/akte.json'
import { dossierCsv } from '@/lib/akte.mjs'
import './akte.css'

const profiles = [...new Set(dossier.map((item) => item.profile))].filter((name) => name !== 'Basis')

// Keep the full register readable in a static export without JavaScript.
const subscribe = () => () => {}
export function Dossier() {
  const interactive = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
  const [selected, setSelected] = useState<string[]>([])
  const filtered = !interactive
    ? dossier
    : dossier.filter((item) => item.profile === 'Basis' || selected.includes(item.profile))
  function download() {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([dossierCsv(filtered)], { type: 'text/csv;charset=utf-8' }))
    link.download = 'openhealth-zulassungsakte-auswahl.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <div className="not-prose dossier">
      {interactive && (
        <div className="dossier-tools">
          <div role="group" aria-label="Profile kombinieren">
            <button type="button" aria-pressed={!selected.length} onClick={() => setSelected([])}>
              Nur Basis
            </button>
            {profiles.map((name) => {
              const active = selected.includes(name)
              const Icon = active ? Check : Plus
              return (
                <button
                  type="button"
                  key={name}
                  aria-pressed={active}
                  onClick={() =>
                    setSelected(active ? selected.filter((value) => value !== name) : [...selected, name])
                  }
                >
                  <Icon size={15} aria-hidden />
                  {name}
                </button>
              )
            })}
            <button type="button" onClick={() => setSelected(profiles)}>
              Alle anzeigen
            </button>
          </div>
          <div className="dossier-result">
            <strong aria-live="polite">
              {filtered.length} von {dossier.length} Unterlagen
            </strong>
            <button type="button" onClick={download}>
              <Download size={16} aria-hidden />
              Auswahl als CSV
            </button>
          </div>
        </div>
      )}
      {selected.includes('DiGA') && !selected.includes('Medizinprodukt') && (
        <p>Für einen eigenen DiGA-Antrag auch das Profil „Medizinprodukt“ prüfen.</p>
      )}
      <ol aria-label="Unterlagen der Zulassungsakte">
        {filtered.map((item) => (
          <li key={item.id}>
            <span>{item.id}</span>
            <div>
              <a href={item.url}>{item.title}</a>
              <small>
                {item.profile} · {item.owner}
              </small>
              <p>{item.proof}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
