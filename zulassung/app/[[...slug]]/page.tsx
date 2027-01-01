import type { ComponentProps } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowRight, ChevronRight, FlaskConical } from 'lucide-react'
import { DocsTitle, DocsDescription, DocsBody } from 'fumadocs-ui/layouts/docs/page'
import mdx from 'fumadocs-ui/mdx'
import { source, chapters, pageURL } from '@/lib/source'
import { origin } from '@/lib/site.mjs'
import { GuideSections } from '@/components/guide-sections'
import { Overview } from '@/components/overview'
import { SystemPaths } from '@/components/system-paths'
import { KvdtRegister } from '@/components/kvdt-register'
import { Dossier } from '@/components/akte'
import { Inventory } from '@/components/inventory'

type Props = { params: Promise<{ slug?: string[] }> }

// Files belong to the static export. Next's route prefetching only applies to pages.
function ArticleLink(props: ComponentProps<'a'>) {
  if (props.href?.startsWith('/downloads/') && !props.href.endsWith('/')) {
    return <a download={props.href.split('/').pop()} {...props} />
  }
  return <mdx.a {...props} />
}

export function generateStaticParams() {
  return source.getPages().map((page) => ({ slug: page.slugs }))
}

export async function generateMetadata({ params }: Props) {
  const page = source.getPage((await params).slug)
  if (!page) notFound()
  return {
    title: page.data.title,
    description: page.data.description,
    alternates: { canonical: origin + page.url },
  }
}

export default async function Page({ params }: Props) {
  const page = source.getPage((await params).slug)
  if (!page) notFound()
  const Body = page.data.body
  if (page.url === '/')
    return (
      <article id="nd-page" className="landing" lang="de">
        <Body components={{ Overview }} />
      </article>
    )
  const procedure = page.slugs[0] === 'germany'
  const index = chapters.findIndex((item) => item.url === pageURL(page.url))
  const previous = chapters[index - 1]
  const next = chapters[index + 1]
  const headings = procedure ? [] : (await page.data.load()).toc.filter((item) => item.depth === 2)
  return (
    <article lang="de" id="nd-page" className="document">
      <nav aria-label="Brotkrumen" className="crumbs">
        <Link href="/">Übersicht</Link>
        <ChevronRight size={14} />
        {page.data.title}
      </nav>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      <div className="notice">
        <FlaskConical size={16} />
        Nur synthetische Daten · Keine Freigabe für den Echtbetrieb
      </div>
      {headings.length > 1 && (
        <nav aria-label="Auf dieser Seite" className="outline-links">
          {headings.map((item) => (
            <a key={item.url} href={item.url}>
              {item.title}
            </a>
          ))}
        </nav>
      )}
      <DocsBody>
        <Body
          components={{
            ...mdx,
            a: ArticleLink,
            GuideSections,
            Inventory,
            KvdtRegister,
            SystemPaths,
            ...(page.slugs[0] === 'zulassungsakte' && { table: () => <Dossier /> }),
            ...(procedure && { h2: 'h2' as const }),
          }}
        />
      </DocsBody>
      <nav aria-label="Kapitel wechseln" className="chapter-links">
        {previous && (
          <Link href={previous.url}>
            <ArrowLeft size={17} />
            {previous.title}
          </Link>
        )}
        {next && (
          <Link href={next.url}>
            {next.title}
            <ArrowRight size={17} />
          </Link>
        )}
      </nav>
    </article>
  )
}
