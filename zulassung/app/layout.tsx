import type { ReactNode } from 'react'
import { Provider } from '@/components/provider'
import { Shell } from '@/components/shell'
import { navigation } from '@/lib/source'
import { origin } from '@/lib/site.mjs'
import './globals.css'

export const metadata = {
  metadataBase: new URL(origin),
  title: { default: 'Zulassungsportal | OpenHealth', template: '%s | OpenHealth Zulassung' },
}

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="de">
      <body>
        <Provider>
          <Shell navigation={navigation}>{children}</Shell>
        </Provider>
      </body>
    </html>
  )
}
