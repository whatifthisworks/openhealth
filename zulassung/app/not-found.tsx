import Link from 'next/link'

export default function NotFound() {
  return (
    <article id="nd-page" className="document" lang="de">
      <h1>Seite nicht gefunden</h1>
      <p>
        Der Link führt zu keinem Kapitel.{' '}
        <Link className="text-fd-primary" href="/">
          Zur Übersicht
        </Link>
      </p>
    </article>
  )
}
