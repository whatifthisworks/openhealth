import { loader } from 'fumadocs-core/source'
import { defineDocs } from 'fumadocs-mdx/macro'
import procedures from '@/content/docs/germany/meta.json'

const docs = defineDocs({ dir: 'content/docs' })
export const source = loader({
  baseUrl: '/',
  source: docs.toFumadocsSource(),
  url: (slugs) => (slugs.length ? '/' + slugs.join('/') + '/' : '/'),
})

export function pageURL(path: string) {
  return path.endsWith('/') ? path : path + '/'
}

function chapter(path: string, label?: string) {
  const page = source.getPage(path ? path.split('/') : [])
  if (!page) throw Error('Kapitel fehlt: ' + path)
  return { url: pageURL(page.url), title: label ?? page.data.title }
}

// Keep the handbook, navigation and chapter order in sync without changing deep links.
const groups: { title: string; links: ReturnType<typeof chapter>[] }[] = []
for (const slug of procedures.pages) {
  if (slug === 'index') continue
  if (slug.startsWith('---')) groups.push({ title: slug.slice(3, -3), links: [] })
  else groups.at(-1)!.links.push(chapter('germany/' + slug))
}

export const navigation = [
  {
    title: 'Einstieg',
    links: [
      chapter('', 'Übersicht'),
      chapter('produktgrenze', 'Produktgrenze'),
      chapter('zulassungsakte'),
      chapter('planung'),
      chapter('germany', 'Prüfliste'),
      chapter('entscheidungen'),
    ],
  },
  {
    title: 'KBV · KV-Abrechnung',
    links: [
      chapter('kvdt-antrag', 'ADT-Antrag'),
      chapter('kvdt-katalog', 'Funktionen und Felder'),
      chapter('kvdt-zugaenge'),
      chapter('kvdt-ti', 'TI-Pauschale'),
      chapter('kvdt-sichtpruefung', 'Sichtprüfung'),
    ],
  },
  {
    title: 'Qualitätsmanagement',
    links: [
      chapter('qms', 'QMS-Pflicht'),
      chapter('qualitaetsprozesse'),
      chapter('risikomanagement'),
      chapter('produktakte', 'Technische Produktakte'),
      chapter('marktbeobachtung', 'Marktbeobachtung'),
      chapter('audit'),
    ],
  },
  { title: 'Verfahren', groups },
  {
    title: 'Technik & Sicherheit',
    links: [
      chapter('sicherheitskonzept'),
      chapter('datenschutz', 'Datenschutz'),
      chapter('abhaengigkeiten', 'Abhängigkeiten & Lizenzen'),
      chapter('teststrategie'),
      chapter('deployment', 'Deployment & Absicherung'),
    ],
  },
  {
    title: 'Unterlagen',
    links: [
      chapter('einreichung'),
      chapter('regelwerke'),
      chapter('pruefmappe'),
      chapter('hmv-einreichung'),
      chapter('vorlagen'),
      chapter('downloads'),
    ],
  },
]
export const chapters = navigation.flatMap(
  (section) => section.links ?? section.groups.flatMap((group) => group.links),
)
