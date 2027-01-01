import { origin } from '@/lib/site.mjs'
import { source, pageURL } from '@/lib/source'

export const dynamic = 'force-static'
export default function sitemap() {
  return source.getPages().map((page) => ({ url: origin + pageURL(page.url) }))
}
