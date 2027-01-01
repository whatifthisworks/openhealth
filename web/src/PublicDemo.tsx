import { NativeSelect } from '@/components/ui/native-select'
import { Workspace } from './App'
import { demoPages } from './DemoPages'
import { exampleId, guest, options, specialty } from './demo'
import { target } from './demo-examples'
import './demo.css'
import './demo-examples.css'

export function PublicDemo() {
  return <>
    <div className="environment test demo-bar">
      <span>Online-Demo · Nur lesen<span> · Praxisleitung · Fiktive Daten</span></span>
      <NativeSelect aria-label="Fachbereich wechseln" value={specialty} onChange={event => {
        const url = new URL(location.href)
        url.searchParams.delete('modul')
        url.searchParams.delete('ansicht')
        url.searchParams.set('fachbereich', event.target.value)
        location.assign(url)
      }}>
        {options.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
      </NativeSelect>
    </div>
    <Workspace user={guest} exampleId={exampleId} previews={demoPages}
      startPreview={target.page ?? (specialty === 'klinik' ? 'demoClinic' : undefined)}/>
  </>
}
