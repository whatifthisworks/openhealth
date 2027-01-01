import { useState, type ReactNode } from 'react'
import { ArrowRight, BookOpen, ChevronRight, LayoutGrid } from 'lucide-react'
import { Button, LinkButton } from '@/components/ui/button'
import { Disclosure, DisclosureTrigger } from '@/components/ui/disclosure'
import { NativeSelect } from '@/components/ui/native-select'
import { SearchInput } from '@/components/ui/search-input'
import { Modal } from './common'
import { specialty } from './demo'
import { demoTarget, examples, examplesByModule, target, type ExampleId } from './demo-examples'
import catalog from './demo-modules.json'
import type { PreviewProps } from './workspace-navigation'

export function DemoSheet({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <div className="page example-page">
      <div className="example-wrap">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="example-facts">
      {rows.map(([term, value]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Choices({
  label,
  items,
  selected,
  change,
}: {
  label: string
  items: readonly string[]
  selected: number
  change: (index: number) => void
}) {
  return (
    <div className="example-options" role="group" aria-label={label}>
      {items.map((name, i) => (
        <Button key={name} variant="plain" aria-pressed={i === selected} onPress={() => change(i)}>
          {name}
        </Button>
      ))}
    </div>
  )
}

export function ExampleForms({ id }: { id: ExampleId }) {
  const { forms, slug, name } = catalog[id]
  return (
    <div className="example-forms">
      {forms.length > 0 && (
        <>
          <h3>{forms.length === 1 ? '1 Formular' : forms.length + ' Formulare'}</h3>
          {forms.map((form) => (
            <Disclosure key={form.id}>
              <DisclosureTrigger>
                {form.name} <small>{form.fields.length} Felder</small>
              </DisclosureTrigger>
              <ul>
                {form.fields.map((field, i) => (
                  <li key={i}>{field}</li>
                ))}
              </ul>
            </Disclosure>
          ))}
        </>
      )}
      <LinkButton
        variant="plain"
        className="example-link"
        href={'https://openhealth.whatifthis.works/module/' + slug + '/'}
        target="_blank"
        rel="noreferrer"
        aria-label={'Dokumentation lesen für ' + name}
      >
        <BookOpen size={16} /> Dokumentation lesen
      </LinkButton>
    </div>
  )
}

function workflow(id: ExampleId) {
  const url = '?modul=' + catalog[id].slug
  if (demoTarget(url).page !== 'extensions') return url
  if (['general-practice', 'family-care'].includes(id)) return '?fachbereich=hausarztpraxis'
  if (catalog[id].area === 'Psychotherapie') return '?fachbereich=psychotherapie'
  if (['physiotherapy', 'remedies'].includes(id)) return '?fachbereich=physiotherapie'
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .replaceAll('ß', 'ss')
    .replace(/([aou])e/g, '$1')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
}

const areas = [...new Set(examples.map((m) => m.area))].sort((a, b) => a.localeCompare(b, 'de'))
export function DemoCatalog({ modules }: PreviewProps) {
  const [query, search] = useState('')
  const [area, select] = useState('')
  const [filter, choose] = useState(0)
  const [current, show] = useState<ExampleId | undefined>(target.item)
  const active = new Set(modules.filter((m) => m.active).map((m) => m.id))
  for (const item of examples) {
    if (demoTarget('?modul=' + item.slug).specialty === specialty) active.add(item.id)
  }
  const terms = normalize(query).trim().split(/\s+/)
  const matches = examples
    .filter((m) => {
      if (area && m.area !== area) return false
      if (filter === 1 && !workflow(m.id)?.startsWith('?modul=')) return false
      if (filter === 2 && !active.has(m.id)) return false
      const text = normalize(
        [m.name, m.area, m.description, m.keywords, ...m.forms.flatMap((f) => [f.name, ...f.fields])].join(
          ' ',
        ),
      )
      return terms.every((term) => text.includes(term))
    })
    .sort((a, b) => Number(active.has(b.id)) - Number(active.has(a.id)) || a.name.localeCompare(b.name, 'de'))
  const item = current && catalog[current]
  const link = current && workflow(current)
  return (
    <DemoSheet
      title="Modulkatalog"
      subtitle="Öffne ein Beispiel oder sieh dir die Felder der Formulare an. Alle Angaben sind fiktiv."
    >
      <Choices
        label="Modulauswahl"
        items={['Alle', 'Mit interaktivem Ablauf', 'Im Fachbereich']}
        selected={filter}
        change={choose}
      />
      <div className="example-tools">
        <SearchInput
          aria-label="Module suchen"
          placeholder="Module, Formulare oder Felder suchen"
          value={query}
          onChange={(e) => search(e.currentTarget.value)}
        />
        <NativeSelect
          aria-label="Bereich filtern"
          value={area}
          onChange={(e) => select(e.currentTarget.value)}
        >
          <option value="">Alle Bereiche</option>
          {areas.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </NativeSelect>
        <span role="status">
          {matches.length} von {examples.length} Modulen
        </span>
      </div>
      {!matches.length && (
        <div>
          <p>Keine passenden Module gefunden.</p>
          <Button
            variant="link"
            onPress={() => {
              search('')
              select('')
              choose(0)
            }}
          >
            Alle Module anzeigen
          </Button>
        </div>
      )}
      <div className="example-grid">
        {matches.map((m) => (
          <Button
            variant="plain"
            className="example-tile"
            key={m.id}
            onPress={() => show(m.id)}
            aria-label={'Beispiel für ' + m.name}
          >
            <span className="example-meta">
              <LayoutGrid size={15} />
              {m.area} ·{' '}
              {m.forms.length
                ? m.forms.length === 1
                  ? '1 Formular'
                  : m.forms.length + ' Formulare'
                : 'Integration'}
            </span>
            <strong>{m.name}</strong>
            <span>{m.description}</span>
            <span className="example-link">
              Beispiel ansehen <ChevronRight size={16} />
            </span>
          </Button>
        ))}
      </div>
      {current && item && (
        <Modal title={item.name} onClose={() => show(undefined)}>
          <div className="example-wrap">
            <span className="example-meta">
              {item.area} · Version {item.version} · Nur lesen
            </span>
            <div className="example-note">
              <h3>{examplesByModule[current][0]}</h3>
              <strong>{examplesByModule[current][1]}</strong>
              <p>{examplesByModule[current][2]}</p>
              {link && (
                <LinkButton variant="plain" className="example-link" href={link}>
                  {link.startsWith('?modul') ? 'Ablauf öffnen' : 'Zum Fachbereich'} <ArrowRight size={16} />
                </LinkButton>
              )}
            </div>
            <ExampleForms id={current} />
          </div>
        </Modal>
      )}
    </DemoSheet>
  )
}
