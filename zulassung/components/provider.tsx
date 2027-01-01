'use client'

import type { ReactNode } from 'react'
import { RootProvider } from 'fumadocs-ui/provider/next'
import { useStaticSearch } from 'fumadocs-core/search/client'
import {
  SearchDialog,
  SearchDialogHeader,
  SearchDialogOverlay,
  SearchDialogIcon,
  SearchDialogContent,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogClose,
} from 'fumadocs-ui/components/dialog/search'
import type { SharedProps } from 'fumadocs-ui/contexts/search'

const de = {
  'Copy Anchor Link(heading anchor)(aria-label)': 'Abschnittslink kopieren',
  'Copied Anchor Link(heading anchor)(aria-label)': 'Abschnittslink kopiert',
  'Search(search dialog)': 'Dokumentation durchsuchen',
  'Close Search(search dialog)(aria-label)': 'Suche schließen',
  'No results found(search dialog)': 'Keine Treffer',
  'Search failed(search dialog)': 'Suche fehlgeschlagen',
  'Copy Text(code block)(aria-label)': 'Text kopieren',
  'Copied Text(code block)(aria-label)': 'Text kopiert',
}

function StaticSearch(props: SharedProps) {
  const search = useStaticSearch({ from: '/search.json' })
  return (
    <SearchDialog
      {...props}
      {...search}
      onOpenChange={(open) => {
        if (!open) search.onSearchChange('')
        props.onOpenChange(open)
      }}
    >
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList
          defaultItems={[
            { type: 'page', id: 'checklist', content: 'Prüfliste und Nachweise', url: '/germany/' },
            { type: 'page', id: 'kbv', content: 'KBV-Zertifizierung', url: '/germany/kbv/' },
            { type: 'page', id: 'hmv', content: 'Heilmittelverordnung und Muster 13', url: '/germany/hmv/' },
            { type: 'page', id: 'security', content: 'Sicherheitskonzept', url: '/sicherheitskonzept/' },
            {
              type: 'page',
              id: 'licences',
              content: 'Abhängigkeiten und Lizenzen',
              url: '/abhaengigkeiten/',
            },
          ]}
        />
      </SearchDialogContent>
    </SearchDialog>
  )
}

export function Provider({ children }: { children: ReactNode }) {
  return (
    <RootProvider
      theme={{ enabled: false }}
      i18n={{ locale: 'de', translations: de }}
      search={{ SearchDialog: StaticSearch }}
    >
      {children}
    </RootProvider>
  )
}
