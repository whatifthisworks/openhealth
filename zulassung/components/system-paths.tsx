import { ArrowDown, ArrowRight, Database, KeyRound, Monitor, Server, ShieldCheck } from 'lucide-react'

export function SystemPaths() {
  return (
    <figure className="network-map not-prose">
      <div className="entry-route">
        <span>
          <Monitor />
          Praxisgerät
        </span>
        <small>
          HTTPS <ArrowRight />
        </small>
        <span>
          <ShieldCheck />
          Caddy
        </span>
      </div>
      <div className="service-routes">
        <div>
          <small>
            <ArrowDown />
            HTTP intern
          </small>
          <span>
            <Server />
            OpenHealth
          </span>
          <small>
            <ArrowDown />
            Netz „practice“
          </small>
          <span>
            <Database />
            Praxisdaten
          </span>
        </div>
        <div>
          <small>
            <ArrowDown />
            HTTP intern
          </small>
          <span>
            <KeyRound />
            Keycloak
          </span>
          <small>
            <ArrowDown />
            Netz „identity“
          </small>
          <span>
            <Database />
            Kontodaten
          </span>
        </div>
      </div>
      <figcaption>
        Hauptzugänge im HTTPS-Profil. Beide Dienste nutzen eine eigene PostgreSQL-Datenbank. Der Anmeldedialog
        und die Kommunikation zwischen den Diensten sind vereinfacht dargestellt.
      </figcaption>
    </figure>
  )
}
