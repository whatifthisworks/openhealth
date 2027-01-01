import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CircleCheck, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/feedback'
import { workflows, type Reading, type Sign, type Scene, type WorkflowId } from './demo-workflows'

function Value({ value }: { value: string | Reading | Sign }) {
  if (typeof value === 'string') return value
  if ('room' in value)
    return (
      <div className="demo-workflow-sign">
        <strong>{value.room}</strong>
        {value.status && (
          <span>
            {value.status} · {value.time}
          </span>
        )}
      </div>
    )
  return (
    <div className="demo-workflow-reading">
      {value.value} von {value.total}
      <Progress aria-hidden="true" value={value.value} max={value.total} />
    </div>
  )
}

export function DemoWorkflow({ id }: { id: WorkflowId }) {
  const { reference, phases, start } = workflows[id]
  const [history, setHistory] = useState<Scene[]>([start])
  const index = history.length - 1
  const scene = history[index]
  const heading = useRef<HTMLHeadingElement>(null)
  const actions = Object.entries(scene.actions)
  const finished = actions.length === 0
  useLayoutEffect(() => {
    // Keep focus inside the modal when the selected action is replaced.
    const node = heading.current!
    node.focus({ preventScroll: true })
    node.closest('dialog')?.scrollTo(0, 0)
  }, [scene])
  return (
    <section className="demo-workflow" aria-label="Interaktives Beispiel">
      <ol className="demo-workflow-phases" aria-label="Ablauf">
        {[...phases, 'Ergebnis'].map((label, i) => (
          <li key={label} aria-current={index === i ? 'step' : undefined} data-past={i < index}>
            <span>{i < index ? <Check size={14} aria-hidden /> : i + 1}</span>
            {label}
          </li>
        ))}
      </ol>
      <div className="demo-workflow-content">
        <div className="demo-workflow-question">
          <h3 ref={heading} tabIndex={-1}>
            {finished && <CircleCheck size={20} aria-hidden />}
            {scene.title}
          </h3>
          <p>{scene.detail}</p>
        </div>
        <div className="demo-workflow-preview">
          <strong>{reference}</strong>
          <dl>
            {scene.rows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <Value value={value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
        {finished ? (
          <Button variant="outline" onPress={() => setHistory([start])}>
            <RotateCcw size={16} />
            Neu starten
          </Button>
        ) : (
          <div className="demo-workflow-actions" role="group" aria-label="Auswahl">
            {actions.map(([label, next]) => (
              <Button variant="plain" key={label} onPress={() => setHistory([...history, next()])}>
                {label}
                <ArrowRight size={16} aria-hidden />
              </Button>
            ))}
          </div>
        )}
      </div>
      {index > 0 && (
        <Button variant="link" onPress={() => setHistory(history.slice(0, -1))}>
          <ArrowLeft size={15} />
          Schritt zurück
        </Button>
      )}
    </section>
  )
}
