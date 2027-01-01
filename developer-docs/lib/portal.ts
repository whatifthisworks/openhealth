import release from '@/.generated/release.json'

export function portalURL(chapter?: string) {
  if (!release.portal) return 'https://github.com/whatifthisworks/openhealth/tree/main/zulassung'
  return chapter ? release.portal + 'germany/' + chapter + '/' : release.portal
}
