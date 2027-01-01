'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef, type ReactNode } from 'react'
import { useSearchContext } from 'fumadocs-ui/contexts/search'
import {
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Boxes,
  ChevronRight,
  CircleDashed,
  ClipboardCheck,
  FileStack,
  FileChartColumn,
  FileDown,
  FilePenLine,
  FlaskConical,
  Github,
  HeartPulse,
  LayoutGrid,
  LockKeyhole,
  Menu,
  Network,
  Route,
  Search,
  Server,
  ShieldCheck,
  Stethoscope,
  Store,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { navigation } from '@/lib/source'
import { developerDocs, repository } from '@/lib/site.mjs'
import review from '@/generated/review.json'

const icons: Record<string, LucideIcon> = {
  '/': LayoutGrid,
  '/produktgrenze/': Route,
  '/kvdt-antrag/': FilePenLine,
  '/kvdt-katalog/': FileStack,
  '/kvdt-zugaenge/': Network,
  '/kvdt-ti/': FileChartColumn,
  '/kvdt-sichtpruefung/': ClipboardCheck,
  '/zulassungsakte/': FileStack,
  '/qms/': ClipboardCheck,
  '/qualitaetsprozesse/': Network,
  '/risikomanagement/': ShieldCheck,
  '/produktakte/': FileChartColumn,
  '/marktbeobachtung/': HeartPulse,
  '/audit/': BadgeCheck,
  '/regelwerke/': BookOpen,
  '/vorlagen/': FilePenLine,
  '/planung/': Route,
  '/germany/': ClipboardCheck,
  '/entscheidungen/': CircleDashed,
  '/germany/market-access/': Store,
  '/germany/kbv/': BadgeCheck,
  '/germany/telematics/': Network,
  '/germany/physiotherapy/': HeartPulse,
  '/germany/medical-devices/': Stethoscope,
  '/sicherheitskonzept/': ShieldCheck,
  '/datenschutz/': LockKeyhole,
  '/abhaengigkeiten/': Boxes,
  '/teststrategie/': FlaskConical,
  '/deployment/': Server,
  '/einreichung/': FilePenLine,
  '/pruefmappe/': FileStack,
  '/hmv-einreichung/': FileChartColumn,
  '/downloads/': FileDown,
}

type Navigation = typeof navigation

function MenuLinks({ sections, close }: { sections: Navigation; close?: () => void }) {
  const current = usePathname()
  const path = current.endsWith('/') ? current : current + '/'

  function item(link: { title: string; url: string }, nested = false) {
    const Icon = !nested && icons[link.url]
    return (
      <Link
        key={link.url}
        href={link.url}
        aria-current={path === link.url ? 'page' : undefined}
        onClick={close}
      >
        {Icon && <Icon />}
        {link.title}
        {link.url === '/germany/' && <small>{review.total}</small>}
        {link.url === '/entscheidungen/' && <small>{review.open}</small>}
      </Link>
    )
  }
  return (
    <nav className="menu" aria-label="Kapitel">
      {sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          {section.links
            ? section.links.map((link) => item(link))
            : section.groups.map((group) => {
                const Icon = icons[group.links[0].url] ?? BookOpen
                const active = group.links.some((link) => link.url === path)
                return (
                  <details key={group.title} open={active}>
                    <summary>
                      <Icon />
                      {group.title}
                      <ChevronRight />
                    </summary>
                    <div>{group.links.map((link) => item(link, true))}</div>
                  </details>
                )
              })}
        </section>
      ))}
    </nav>
  )
}

function Brand({ close }: { close?: () => void }) {
  return (
    <Link className="brand" href="/" onClick={close}>
      <img src="/openhealth.svg" width="31" height="31" alt="" />
      OpenHealth
    </Link>
  )
}

export function Shell({ navigation, children }: { navigation: Navigation; children: ReactNode }) {
  const { setOpenSearch, hotKey } = useSearchContext()
  const drawer = useRef<HTMLDialogElement>(null)
  const close = () => drawer.current?.close()
  return (
    <>
      <a className="skip" href="#inhalt">
        Zum Inhalt
      </a>
      <header className="top">
        <button
          className="hamburger"
          aria-label="Navigation öffnen"
          onClick={() => drawer.current?.showModal()}
        >
          <Menu />
        </button>
        <Brand />
        <span className="site-label">Zulassung</span>
        <button className="portal-search" aria-label="Portal durchsuchen" onClick={() => setOpenSearch(true)}>
          <Search size={17} />
          <span>Portal durchsuchen</span>
          <kbd>
            {hotKey.map((key, index) => (
              <span key={index}>{key.display}</span>
            ))}
          </kbd>
        </button>
        <a className="dev-link" href={developerDocs + '/'}>
          <BookOpen size={17} />
          Entwicklerdocs
          <ArrowUpRight size={15} />
        </a>
        <a className="github" href={repository} aria-label="OpenHealth auf GitHub">
          <Github size={20} />
        </a>
      </header>
      <aside className="desktop-menu">
        <MenuLinks sections={navigation} />
        <div className="version">
          OpenHealth <span>v{review.version}</span>
        </div>
      </aside>
      <dialog
        ref={drawer}
        aria-label="Navigation"
        onClick={(event) => {
          if (event.target === drawer.current) close()
        }}
      >
        <div className="drawer">
          <div>
            <Brand close={close} />
            <button aria-label="Navigation schließen" onClick={close}>
              <X />
            </button>
          </div>
          <MenuLinks sections={navigation} close={close} />
          <a className="dev-link" href={developerDocs + '/'}>
            <BookOpen size={17} />
            Entwicklerdocs
            <ArrowUpRight size={15} />
          </a>
        </div>
      </dialog>
      <noscript>
        <details className="offline-menu">
          <summary>Navigation</summary>
          <MenuLinks sections={navigation} />
        </details>
      </noscript>
      <main id="inhalt">{children}</main>
    </>
  )
}
