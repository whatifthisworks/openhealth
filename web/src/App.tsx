import { Button, LinkButton } from '@/components/ui/button'
import { Command as CommandMenu } from '@/components/ui/command'
import { Toast } from '@/components/ui/feedback'
import { Kbd, Navigation, Sidebar } from '@/components/ui/navigation'
import { Badge } from '@/components/ui/badge'
import { NativeSelect } from '@/components/ui/native-select'
import { featureEnabled } from '../../shared/features'
import type { TodayItem } from '../../shared/today'
import type { TodayView } from './Today'
import type { SearchTarget } from '../../shared/search'
import { PilotBanner } from './PilotBanner'
import { calendarDate } from '../../shared/dates'
import { useDirectory } from './directory'
import { Fragment, type ReactNode, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Command,
  ContactRound,
  LockKeyhole,
  LogOut,
  PanelLeft,
  Plus,
  Search,
  UserRoundCog,
  UserRoundCheck,
  X,
} from 'lucide-react'
import {
  workspaceNavigation,
  type DemoPage,
  type Page,
  type Section,
  type WorkspacePage,
} from './workspace-navigation'
import type { Appointment, Patient, User } from '../../shared/types'
import { can } from '../../shared/access'
import type { Practice } from '../../shared/practice'
import { Settings } from './Settings'
import { StartPage, StartTools } from './StartPage'
import { PracticeSettings, Tasks } from './Practice'
import { ImportPatient } from './Exchange'
import type { ModuleInfo } from '../../shared/modules'
import {
  Calendar,
  CalendarActions,
  Categories,
  MiniCalendar,
  useSchedule,
  type AppointmentDraft,
} from './Calendar'
import {
  Avatar,
  Brand,
  containTab,
  ErrorBox,
  fullName,
  Loading,
  Modal,
  padDate,
  Popover,
  roles,
  useQuery,
} from './common'
import { SessionGate } from './Session'
import type { WorkspaceSession } from './workspaceSession'
import { AppointmentEditor, PatientEditor } from './Editors'
import { Patients, RecordView, type RecordTarget } from './Patients'
import { Audit, Modules } from './Management'
import { SeriesWorklist } from './Series'
import './styles.css'
import './calendar.css'
import './practice.css'

const PracticeOverview = lazy(() =>
  import('./PracticeOverview').then((m) => ({ default: m.PracticeOverview })),
)
const PortalDesk = lazy(() => import('./Portal').then((m) => ({ default: m.PortalDesk })))
const Planning = lazy(() => import('./Planning').then((m) => ({ default: m.Planning })))
const Marketplace = lazy(() => import('./Marketplace').then((m) => ({ default: m.Marketplace })))
const Maintenance = lazy(() => import('./Maintenance').then((m) => ({ default: m.Maintenance })))
const Devices = lazy(() => import('./Devices').then((m) => ({ default: m.Devices })))
const Kim = lazy(() => import('./Kim').then((m) => ({ default: m.Kim })))
const Visits = lazy(() => import('./Visits').then((m) => ({ default: m.Visits })))
const Today = lazy(() => import('./Today').then((m) => ({ default: m.Today })))
const DocumentInbox = lazy(() => import('./DocumentInbox').then((m) => ({ default: m.DocumentInbox })))
const Pilot = lazy(() => import('./Pilot').then((m) => ({ default: m.Pilot })))
const Rehearsal = lazy(() => import('./Rehearsal').then((m) => ({ default: m.Rehearsal })))
const RecordSearch = lazy(() => import('./Search').then((m) => ({ default: m.RecordSearch })))
const QuotaBoard = lazy(() => import('./QuotaBoard').then((m) => ({ default: m.QuotaBoard })))
const Ledger = lazy(() => import('./Ledger').then((m) => ({ default: m.Ledger })))

const isTablet = () => window.innerWidth < 1050

export function App() {
  return <SessionGate>{(session) => <Workspace user={session.user} session={session} />}</SessionGate>
}

type Editor =
  | { kind: 'appointment'; draft: AppointmentDraft }
  | { kind: 'patient'; draft?: Patient }
  | { kind: 'import' }
  | { kind: 'search' }

export function Workspace({
  user,
  session,
  exampleId,
  previews,
  startPreview,
}: {
  user: User
  session?: WorkspaceSession
  exampleId?: string
  previews?: readonly DemoPage[]
  startPreview?: DemoPage['id']
}) {
  const readOnly = !session
  const catalogRevision = session?.catalogRevision
  const [requested, setPage] = useState<Page>(session ? 'home' : startPreview ?? 'home')
  const [hideNames, setHideNames] = useState(false)
  const [pilotRefresh, refreshPilot] = useState(0)
  const [patientId, setPatientId] = useState<string>()
  const [source, setSource] = useState<SearchTarget>()
  const [target, setTarget] = useState<RecordTarget>()
  const [todayView, setTodayView] = useState<TodayView>({ filter: 'all', order: 'oldest' })
  const [listId, setListId] = useState<string>()
  const [editor, setEditor] = useState<Editor>()
  const [sidebar, setSidebar] = useState(!isTablet())
  const [compact, setCompact] = useState(isTablet)
  const overlay = compact && sidebar
  const side = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const content = useRef<HTMLElement>(null)
  const focus = useRef<'content' | 'toggle' | 'navigation' | null>(null)
  const hideSidebar = () => {
    focus.current = 'toggle'
    setSidebar(false)
  }
  useLayoutEffect(() => {
    // Run after inert has changed and the previous dialog has released focus.
    const request = focus.current
    focus.current = null
    if (request === 'toggle') toggle.current?.focus()
    if (request === 'content') content.current?.focus()
    if (request === 'navigation') {
      const current =
        side.current?.querySelector<HTMLElement>('nav [aria-current]') ??
        side.current?.querySelector('nav button')
      current?.focus()
    }
  })
  const [revision, setRevision] = useState(0)
  const [toast, setToast] = useState('')
  const [now, setNow] = useState(new Date())
  const schedule = useSchedule()
  const [filter, setFilter] = useState({ q: '', offset: 0 })
  const accessRevision = revision + '/' + catalogRevision
  const usersQuery = useQuery<User[]>('/users', accessRevision)
  const modulesQuery = useQuery<ModuleInfo[]>('/modules', accessRevision)
  const practiceQuery = useQuery<Practice>('/practice', revision)
  const practice = practiceQuery.data
  const users = usersQuery.data
  const modules = modulesQuery.data
  // Only the session knows the current role and any temporary restrictions.
  // A cached directory entry can still describe the previous role or the demo practice owner.
  const me = session?.user ?? user
  const {
    sections,
    account,
    shortcuts,
    resolve,
    has,
    manage,
    create,
    install,
    owner,
    lab,
    seriesModules,
    boards,
    ledgers,
  } = workspaceNavigation(me, modules ?? [], session, previews)
  const { id: page, label, view: Preview } = resolve(requested)
  const directory = has('patients')
  const currentList = seriesModules.find((m) => m.id === listId) ?? seriesModules[0]
  const patientQuery = useQuery<Patient>(
    page === 'patients' && patientId ? '/patients/' + patientId : null,
    revision,
  )
  const patient = patientQuery.data
  const error = usersQuery.error || modulesQuery.error || practiceQuery.error

  // Drop the former page and its record when access changes, even if the role is restored later.
  if (page !== requested) selectPage(page)
  else if (editor?.kind === 'appointment' && !manage) setEditor(undefined)
  else if ((editor?.kind === 'patient' || editor?.kind === 'import') && !create) setEditor(undefined)

  function visit(next: Page, id?: string) {
    if (!has(next)) return
    focus.current = 'content'
    if (page === next && patientId === id && !overlay && !editor) {
      focus.current = null
      content.current?.focus()
    }
    selectPage(next, id)
    if (isTablet()) setSidebar(false)
  }
  function selectPage(next: Page, id?: string) {
    setPage(next)
    setPatientId(id)
    setTarget(undefined)
    setSource(undefined)
    setEditor(undefined)
  }
  function openToday(item: TodayItem) {
    visit('patients', item.patient.id)
    const { moduleId, id, reference } = item
    switch (item.source) {
      case 'replacement':
        setTarget({ moduleId, seriesId: reference, replacementId: id, fromToday: true })
        break
      case 'followUp':
        setTarget({ moduleId, caseId: id, initialAction: 'decision', fromToday: true })
        break
      case 'draft':
        setTarget({ moduleId, caseId: item.caseId, initialAction: item.form, fromToday: true })
        break
      case 'evaluation':
        setTarget({ moduleId, goalId: id, fromToday: true })
        break
    }
  }
  const edit = (draft: AppointmentDraft) => {
    if (manage) setEditor({ kind: 'appointment', draft })
    else if (draft.patientId) visit('patients', draft.patientId)
  }
  const add = () =>
    edit(
      page === 'home'
        ? { date: calendarDate() }
        : { date: schedule.date, userId: schedule.staffId || undefined, patientId },
    )
  const openDay = (id?: string, day = calendarDate()) => {
    schedule.showDay(day)
    schedule.setStaffId(id ?? '')
    schedule.setHidden([])
    schedule.setShowDone(true)
    visit('calendar')
  }
  const openPatient = (id: string) => visit('patients', id)
  const addPatient = () => setEditor({ kind: 'patient' })
  const done = (message: string) => {
    setEditor(undefined)
    setRevision((r) => r + 1)
    setToast(message)
  }
  useEffect(() => {
    const tick = window.setInterval(() => setNow(new Date()), 30000)
    const resize = () => {
      if (isTablet() && side.current?.contains(document.activeElement)) focus.current = 'toggle'
      setCompact(isTablet())
      setSidebar(!isTablet())
    }
    const query = window.matchMedia('(max-width: 1049px)')
    query.addEventListener('change', resize)
    return () => {
      clearInterval(tick)
      query.removeEventListener('change', resize)
    }
  }, [])
  useEffect(() => {
    if (!toast) return
    const hide = window.setTimeout(() => setToast(''), 3500)
    return () => clearTimeout(hide)
  }, [toast, revision])
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (!document.querySelector('dialog[open]')) setEditor({ kind: 'search' })
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])
  const close = () => setEditor(undefined)
  if (error)
    return (
      <div className="center">
        <ErrorBox message={error} />
        <Button variant="outline" onPress={() => setRevision((n) => n + 1)}>
          Erneut versuchen
        </Button>
        {session && (
          <Button variant="link" onPress={session.logout}>
            Abmelden
          </Button>
        )}
      </div>
    )
  if (!users || !modules || !practice)
    return (
      <div className="center">
        <Loading />
      </div>
    )
  const views = {
    home: () => (
      <StartPage
        me={me}
        now={now}
        users={users}
        revision={accessRevision}
        readOnly={readOnly}
        hideNames={hideNames}
        add={manage ? add : undefined}
        addPatient={create ? addPatient : undefined}
        openExample={
          readOnly && exampleId
            ? () => {
                openPatient(exampleId)
                setTarget({ moduleId: '', documents: true })
              }
            : undefined
        }
        openPatient={openPatient}
        openDay={openDay}
        tasks={() => visit('tasks')}
        search={() => setEditor({ kind: 'search' })}
        links={shortcuts.map(({ id, icon, label }) => ({ label, icon, open: () => visit(id) }))}
      />
    ),
    calendar: () => (
      <Calendar
        writable={manage}
        sites={featureEnabled(me, 'sites') ? practice.locations : undefined}
        schedule={schedule}
        users={users}
        revision={revision}
        edit={edit}
        now={now}
      />
    ),
    search: () => (
      <Suspense fallback={<Loading />}>
        <RecordSearch
          documents={can(me, 'core.documents.read')}
          open={({ patient, kind, id, entryId, line, revision }) => {
            visit('patients', patient.id)
            setSource({ kind, id, entryId, line, revision })
          }}
        />
      </Suspense>
    ),
    portal: () => (
      <Suspense fallback={<Loading />}>
        <PortalDesk me={me} refresh={() => setRevision((n) => n + 1)} />
      </Suspense>
    ),
    planning: () => (
      <Suspense fallback={<Loading />}>
        <Planning me={me} users={users} refresh={() => setRevision((n) => n + 1)} />
      </Suspense>
    ),
    devices: () => (
      <Suspense fallback={<Loading />}>
        <Devices refresh={() => setRevision((n) => n + 1)} />
      </Suspense>
    ),
    kim: () => (
      <Suspense fallback={<Loading />}>
        <Kim refresh={() => setRevision((n) => n + 1)} openPatient={openPatient} />
      </Suspense>
    ),
    maintenance: () => (
      <Suspense fallback={<Loading />}>
        <Maintenance />
      </Suspense>
    ),
    marketplace: () => (
      <Suspense fallback={<Loading />}>
        <Marketplace me={me} refresh={() => setRevision((n) => n + 1)} />
      </Suspense>
    ),
    visits: () =>
      session && (
        <Suspense fallback={<Loading />}>
          <Visits me={me} lock={session.lock} refresh={() => setRevision((n) => n + 1)} />
        </Suspense>
      ),
    overview: () => (
      <Suspense fallback={<Loading />}>
        <PracticeOverview me={me} modules={modules} />
      </Suspense>
    ),
    today: () => (
      <Suspense fallback={<Loading />}>
        <Today
          key={accessRevision}
          modules={modules}
          view={todayView}
          remember={setTodayView}
          open={openToday}
          tasks={() => visit('tasks')}
        />
      </Suspense>
    ),
    documents: () => (
      <Suspense fallback={<Loading />}>
        <DocumentInbox
          me={me}
          open={(id) => {
            visit('patients', id)
            setTarget({ moduleId: '', documents: true })
          }}
        />
      </Suspense>
    ),
    patients: () =>
      patient ? (
        <RecordView
          open={(id, moduleId) => {
            openPatient(id)
            if (moduleId) setTarget({ moduleId })
          }}
          key={patient.id}
          patient={patient}
          modules={modules}
          me={me}
          practice={practice}
          source={source}
          target={target}
          users={users}
          kim={!readOnly && has('kim')}
          refresh={() => setRevision((n) => n + 1)}
          edit={edit}
          revision={revision}
          editPatient={() => setEditor({ kind: 'patient', draft: patient })}
        />
      ) : patientId ? (
        <Loading error={patientQuery.error} />
      ) : (
        <Patients
          filter={filter}
          setFilter={setFilter}
          revision={revision}
          open={openPatient}
          add={create ? addPatient : undefined}
        />
      ),
    settings: () =>
      session && (
        <Settings
          user={me}
          accountUrl={session.accountUrl}
          adminUrl={session.adminUrl}
          catalogRevision={catalogRevision}
          refresh={() => setRevision((n) => n + 1)}
          practice={
            can(me, 'core.practice.manage') ? (
              <PracticeSettings
                users={featureEnabled(me, 'sites') ? users : undefined}
                key={practice.revision}
                practice={practice}
                done={done}
              />
            ) : undefined
          }
        />
      ),
    pilot: () => (
      <Suspense fallback={<Loading />}>
        <Pilot me={me} refresh={pilotRefresh} changed={() => setRevision((n) => n + 1)} />
      </Suspense>
    ),
    rehearsal: () => (
      <Suspense fallback={<Loading />}>
        <Rehearsal
          me={me}
          changed={() => setRevision((n) => n + 1)}
          openCase={(id, seriesId) => {
            visit('patients', id)
            setTarget({ moduleId: 'physiotherapy', seriesId })
          }}
        />
      </Suspense>
    ),
    tasks: () => (
      <Tasks
        me={me}
        users={users}
        readOnly={readOnly}
        openPatient={openPatient}
        addPatient={create ? addPatient : undefined}
        openCalendar={openDay}
      />
    ),
    audit: () => <Audit directory={directory} />,
    quotas: () => (
      <Suspense fallback={<Loading />}>
        <QuotaBoard
          modules={boards}
          open={(moduleId, id, caseId) => {
            visit('patients', id)
            setTarget({ moduleId, caseId })
          }}
        />
      </Suspense>
    ),
    billing: () => (
      <Suspense fallback={<Loading />}>
        <Ledger
          modules={ledgers}
          me={me}
          open={(moduleId, id, billId) => {
            visit('patients', id)
            setTarget({ moduleId, billId })
          }}
        />
      </Suspense>
    ),
    series: () =>
      currentList && (
        <SeriesWorklist
          key={currentList.id}
          module={currentList}
          open={(id, seriesId) => {
            visit('patients', id)
            setTarget({ moduleId: currentList.id, seriesId })
          }}
        />
      ),
    modules: () => <Modules modules={modules} owner={owner} isAdmin={install} done={done} />,
  } satisfies Record<WorkspacePage, () => ReactNode>
  return (
    <div className={'shell' + (sidebar ? ' open' : '')}>
      {!overlay && (
        <LinkButton
          variant="plain"
          className="skip-content"
          href="#workspace-content"
          onClick={(event) => {
            event.preventDefault()
            content.current?.focus()
          }}
        >
          Zum Hauptinhalt
        </LinkButton>
      )}
      {sidebar && (
        <Sidebar
          id="workspace-sidebar"
          onDismiss={hideSidebar}
          ref={side}
          aria-label="Seitenleiste"
          role={overlay ? 'dialog' : undefined}
          aria-modal={overlay || undefined}
          onKeyDown={(event) => {
            if (!overlay || event.defaultPrevented) return
            if (event.key === 'Escape') {
              event.preventDefault()
              hideSidebar()
            } else containTab(event)
          }}
        >
          <div className="side-logo">
            <Brand />
            <Button
              variant="ghost"
              className="mobile-close"
              onPress={hideSidebar}
              aria-label="Menü schließen"
            >
              <X />
            </Button>
          </div>
          <div className="side-content">
            <Button
              variant="plain"
              className="searchbox"
              aria-keyshortcuts="Control+k Meta+k"
              onPress={() => setEditor({ kind: 'search' })}
            >
              <Search />
              Suchen<Kbd>{navigator.platform.includes('Mac') ? <Command size={12} /> : 'Strg'} K</Kbd>
            </Button>
            <Navigation aria-label="Hauptnavigation" keyboard>
              {sections.map(({ id, label, icon: Icon, group }, index) => (
                <Fragment key={id}>
                  {group && sections.length > 7 && group !== sections[index - 1]?.group && (
                    <span className="nav-section">{group}</span>
                  )}
                  <Button
                    variant="plain"
                    aria-current={page === id ? 'page' : undefined}
                    onPress={() => visit(id)}
                  >
                    <Icon />
                    {label}
                  </Button>
                </Fragment>
              ))}
            </Navigation>
            {page === 'calendar' && (
              <>
                <MiniCalendar
                  key={schedule.date}
                  schedule={schedule}
                  pick={(day) => {
                    schedule.setDate(day)
                    if (isTablet()) hideSidebar()
                  }}
                />
                <Categories schedule={schedule} />
              </>
            )}
          </div>
          <div className="account">
            {!session ? (
              <LinkButton variant="plain" className="profile" href="https://openhealth.whatifthis.works/">
                <ArrowUpRight size={18} />
                <span>
                  <b>Zur Projektwebsite</b>
                  <small>OpenHealth</small>
                </span>
              </LinkButton>
            ) : (
              <Popover
                variant="unstyled"
                align="left"
                label="Benutzermenü"
                className="profile"
                button={
                  <>
                    <Avatar size={36} name={me.name} />
                    <span>
                      <b>{me.name}</b>
                      <small>
                        {me.coverageOnly
                          ? 'Vertretung'
                          : me.teamOnly
                            ? 'Behandlungsteam'
                            : me.roleNames?.join(' · ') || roles[me.role]}
                      </small>
                    </span>
                    <ChevronDown />
                  </>
                }
              >
                {(dismiss) => (
                  <>
                    <div className="account-email">{me.email}</div>
                    <LinkButton
                      variant="plain"
                      href={session.accountUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onPress={dismiss}
                    >
                      <UserRoundCog />
                      Keycloak-Konto
                      <ArrowUpRight />
                    </LinkButton>
                    {account.map(({ id, label, icon: Icon }) => (
                      <Button
                        key={id}
                        variant="plain"
                        onPress={() => {
                          dismiss()
                          visit(id)
                        }}
                      >
                        <Icon />
                        {label}
                      </Button>
                    ))}
                    <Button variant="plain" onPress={session.switchUser}>
                      <UserRoundCheck />
                      Benutzer wechseln
                    </Button>
                    <Button variant="plain" onPress={session.lock}>
                      <LockKeyhole />
                      Arbeitsplatz sperren
                    </Button>
                    <Button variant="plain" onPress={session.logout}>
                      <LogOut />
                      Abmelden
                    </Button>
                  </>
                )}
              </Popover>
            )}
          </div>
        </Sidebar>
      )}
      <main
        ref={content}
        id="workspace-content"
        aria-label={patient ? fullName(patient) : label}
        tabIndex={-1}
        inert={overlay}
      >
        <header className="topbar">
          <Button
            variant="ghost"
            className="side-toggle"
            aria-label="Seitenleiste umschalten"
            ref={toggle}
            aria-expanded={sidebar}
            aria-controls={sidebar ? 'workspace-sidebar' : undefined}
            onPress={() => {
              if (sidebar) hideSidebar()
              else {
                focus.current = 'navigation'
                setSidebar(true)
              }
            }}
          >
            <PanelLeft />
          </Button>
          {target?.fromToday && has('today') ? (
            <Button variant="plain" className="breadcrumb" onPress={() => visit('today')}>
              Zurück zu Heute
            </Button>
          ) : patientId ? (
            <Button variant="plain" className="breadcrumb" onPress={() => visit('patients')}>
              Patienten
            </Button>
          ) : (
            <h1>{label}</h1>
          )}
          {patient && (
            <>
              <span className="slash">/</span>
              <h1>{fullName(patient)}</h1>
            </>
          )}
          <span className="grow" />
          {page === 'home' && (
            <StartTools
              practice={practice.name}
              hideNames={hideNames}
              toggleNames={directory ? () => setHideNames((v) => !v) : undefined}
              refresh={() => {
                setNow(new Date())
                setRevision((r) => r + 1)
              }}
              lock={session?.lock}
            />
          )}
          {page === 'calendar' && (
            <CalendarActions
              me={me}
              lab={lab}
              refresh={() => setRevision((n) => n + 1)}
              writable={manage}
              schedule={schedule}
              users={users}
              edit={edit}
            />
          )}
          {page === 'series' &&
            currentList &&
            (seriesModules.length > 1 ? (
              <NativeSelect
                aria-label="Fachmodul auswählen"
                value={currentList.id}
                onChange={(e) => setListId(e.target.value)}
              >
                {seriesModules.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </NativeSelect>
            ) : (
              <Badge>{currentList.name}</Badge>
            ))}
          {page === 'patients' && !patientId && create && (
            <Button variant="outline" onPress={() => setEditor({ kind: 'import' })}>
              Importieren
            </Button>
          )}
          {page === 'patients' && (patientId ? patient && manage : create) && (
            <Button onPress={patient ? add : addPatient}>
              <Plus />
              {patient ? 'Neuer Termin' : 'Neuer Patient'}
            </Button>
          )}
        </header>
        {Preview ? (
          <Preview
            openPatient={openPatient}
            openDocument={(id, documentId) => {
              openPatient(id)
              setSource({ kind: 'document', id: documentId, revision: 1, line: 1 })
            }}
            modules={modules}
            practice={practice}
            users={users}
            me={me}
          />
        ) : (
          <>
            {!readOnly && <PilotBanner revision={revision} updated={() => refreshPilot((n) => n + 1)} />}
            {views[page]()}
          </>
        )}
      </main>
      {editor?.kind === 'appointment' && manage && (
        <AppointmentEditor
          practice={practice}
          draft={editor.draft}
          users={users}
          me={me}
          close={close}
          openPatient={openPatient}
          refresh={() => setRevision((n) => n + 1)}
          saved={(apt?: Appointment, message?: string) => {
            if (apt) schedule.reveal(apt)
            done(message ?? (apt ? 'Termin gespeichert' : 'Termin gelöscht'))
          }}
        />
      )}
      {editor?.kind === 'patient' && create && (
        <PatientEditor
          open={openPatient}
          patient={editor.draft}
          close={close}
          saved={(p) => {
            done('Stammdaten gespeichert')
            openPatient(p.id)
          }}
        />
      )}
      {editor?.kind === 'import' && create && (
        <ImportPatient
          open={openPatient}
          close={close}
          saved={(p) => {
            done('Stammdaten importiert')
            openPatient(p.id)
          }}
        />
      )}
      {editor?.kind === 'search' && (
        <Palette
          directory={directory}
          sections={sections}
          create={create}
          manage={manage}
          close={close}
          visit={visit}
          add={add}
          addPatient={addPatient}
        />
      )}
      {toast && (
        <Toast>
          <CheckCircle2 size={17} />
          {toast}
        </Toast>
      )}
    </div>
  )
}

function Palette({
  directory,
  visit,
  close,
  add,
  addPatient,
  sections,
  create,
  manage,
}: {
  sections: Section[]
  create: boolean
  manage: boolean
  directory: boolean
  visit: (page: Page, id?: string) => void
  close: () => void
  add: () => void
  addPatient: () => void
}) {
  const [query, setQuery] = useState('')
  const { data, error } = useDirectory(query, 0, 20, directory)
  const commands = [
    ...(manage ? [{ label: 'Neuer Termin', icon: Plus, run: add, hint: 'Aktion' }] : []),
    ...(create ? [{ label: 'Neuer Patient', icon: Plus, run: addPatient, hint: 'Aktion' }] : []),
    ...sections.map(({ id, label, icon }) => ({ label, icon, run: () => visit(id), hint: 'Öffnen' })),
  ].filter((a) => (a.label + ' ' + a.hint).toLowerCase().includes(query.toLowerCase().trim()))
  const actions = [
    ...commands,
    ...(data?.items ?? []).map((p) => ({
      label: fullName(p),
      icon: ContactRound,
      hint: padDate(p.birthDate),
      run: () => visit('patients', p.id),
    })),
  ]
  return (
    <Modal title="Suche und Befehle" onClose={close}>
      <CommandMenu
        id="command"
        label="Patienten, Bereiche oder Aktionen suchen"
        placeholder="Patienten, Bereiche oder Aktionen suchen …"
        help="↑ ↓ auswählen · Eingabe öffnen · Esc schließen"
        resultsLabel="Suchergebnisse"
        value={query}
        onChange={setQuery}
        actions={actions}
        empty={error || (directory && !data ? 'Suche läuft …' : 'Keine Ergebnisse')}
      />
    </Modal>
  )
}
