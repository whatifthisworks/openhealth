import Link from 'next/link'
import {
  Files,
  ListChecks,
  Route,
  ArrowRight,
  BadgeCheck,
  Boxes,
  ChevronRight,
  ClipboardList,
  Download,
  FlaskConical,
  Info,
  Network,
  Server,
  ShieldCheck,
} from 'lucide-react'
import review from '@/generated/review.json'

const topics = [
  {
    title: 'Produktgrenze',
    url: '/produktgrenze/',
    icon: Route,
    color: 'teal',
    text: 'Wann reicht Praxisverwaltung und wann greift das Medizinprodukterecht?',
  },
  {
    title: 'Zulassungsakte',
    url: '/zulassungsakte/',
    icon: Files,
    color: 'blue',
    text: 'Unterlagen je Einsatzbereich auswählen und als Arbeitsliste exportieren.',
  },
  {
    title: 'Qualitätsmanagement',
    url: '/qms/',
    icon: ListChecks,
    color: 'purple',
    text: 'QMS-Pflicht klären, Abläufe festlegen und Lücken prüfen.',
  },
  {
    title: 'KBV-Zertifizierung',
    url: '/germany/kbv/',
    icon: BadgeCheck,
    color: 'teal',
    text: 'Prüfverfahren, Anträge und Nachweise für alle 15 KBV-Themen.',
  },
  {
    title: 'Sicherheitskonzept',
    url: '/sicherheitskonzept/',
    icon: ShieldCheck,
    color: 'blue',
    text: 'Schutz der Patientendaten, Zugriffsrechte und verbleibende Risiken.',
  },
  {
    title: 'Abhängigkeiten & Lizenzen',
    url: '/abhaengigkeiten/',
    icon: Boxes,
    color: 'purple',
    text: 'Softwarepakete, Versionen und Lizenzangaben durchsuchen.',
  },
  {
    title: 'Teststrategie',
    url: '/teststrategie/',
    icon: FlaskConical,
    color: 'orange',
    text: 'Teststufen, Gegenproben und Kriterien für die Freigabe.',
  },
  {
    title: 'Deployment & Absicherung',
    url: '/deployment/',
    icon: Server,
    color: 'blue',
    text: 'Installation, Netzgrenzen, Updates und Wiederanlauf prüfen.',
  },
  {
    title: 'Telematikinfrastruktur',
    url: '/germany/telematics/',
    icon: Network,
    color: 'teal',
    text: 'Verfahren der gematik, ePA und Nachweise für den TI-Anschluss.',
  },
]

const statuses = [
  { label: 'Im Test belegt', slug: 'belegt', count: review.tested },
  { label: 'Teilweise', slug: 'teilweise', count: review.partial },
  { label: 'Offen', slug: 'offen', count: review.open },
]

export function Overview() {
  return (
    <>
      <section className="hero">
        <div>
          <div className="phase">In Vorbereitung</div>
          <h1>Zulassungsportal</h1>
          <p>Planung, Anforderungen und Nachweise für die Zulassung von OpenHealth in Deutschland.</p>
          <div className="actions">
            <Link href="/planung/">
              Zum Zulassungsplan <ArrowRight size={17} />
            </Link>
            <Link href="/downloads/">
              <Download size={17} /> Downloads
            </Link>
          </div>
        </div>
        <img src="/pruefung.svg" width="420" height="270" alt="" />
      </section>
      <section className="progress-card">
        <div className="progress-head">
          <h2>Prüfstand</h2>
          <span>Stand {review.date}</span>
          <Link href="/germany/">
            <ClipboardList size={16} />
            Alle {review.total} Prüfpunkte <ArrowRight size={15} />
          </Link>
        </div>
        <div className="bars" aria-hidden>
          {statuses.map((s) => (
            <span key={s.slug} className={s.slug} style={{ flex: s.count }} />
          ))}
        </div>
        <div className="legend">
          {statuses.map((s) => (
            <Link key={s.slug} href={'/germany/?status=' + s.slug + '#pruefpunkte'}>
              <i className={s.slug} />
              <b>{s.count}</b> {s.label}
            </Link>
          ))}
        </div>
        <p>
          <Info size={15} />
          Nur synthetische Daten. Es liegt keine Freigabe für den Echtbetrieb vor.
        </p>
      </section>
      <section className="topics">
        <h2>Themenbereiche</h2>
        <div>
          {topics.map(({ title, url, text, icon: Icon, color }) => (
            <Link href={url} key={url}>
              <div className={color}>
                <Icon size={22} strokeWidth={1.85} />
              </div>
              <ChevronRight className="card-arrow" size={18} />
              <h3>{title}</h3>
              <p>{text}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
