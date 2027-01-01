import type { ComponentType } from 'react'
import {
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  Cable,
  ChartNoAxesCombined,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  ContactRound,
  Headset,
  Hospital,
  History,
  House,
  Inbox,
  LayoutGrid,
  ListChecks,
  Mail,
  MessagesSquare,
  Pill,
  Puzzle,
  ReceiptText,
  Route,
  Search,
  Settings2,
  ShieldCheck,
  Store,
  Sunrise,
  UsersRound,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import { can } from '../../shared/access'
import { canBill } from '../../shared/billing'
import { featureEnabled } from '../../shared/features'
import type { ModuleInfo } from '../../shared/modules'
import { formPermission } from '../../shared/permissions'
import type { Practice } from '../../shared/practice'
import { quotaAdminForms } from '../../shared/quota'
import type { User } from '../../shared/types'
import type { WorkspaceSession } from './workspaceSession'

type Session = Pick<WorkspaceSession, 'environment'>
type Definition = {
  id: string
  label: string
  icon: LucideIcon
  group: '' | 'Praxis' | 'Verwaltung' | 'Konto'
  shortcut?: string
  demoShortcut?: string
  demoIcon?: LucideIcon
} & ({ visible: boolean; demo?: 'shared' | 'preview' } | { demo: 'preview'; visible?: never })

const home = {
  id: 'home',
  label: 'Startseite',
  icon: House,
  group: '',
  visible: true,
  demo: 'shared',
} as const

function registry(me: User, modules: ModuleInfo[], session: Session | undefined) {
  const directory = can(me, 'core.patients.read')
  const calendar = can(me, 'core.calendar.read')
  const manage = !!session && can(me, 'core.calendar.manage')
  const create = !!session && can(me, 'core.patients.write')
  const records = directory && can(me, 'core.records.read')
  const owner = me.active && !!me.roles?.includes('admin')
  const unrestricted = !me.coverageOnly && !me.teamOnly
  const admin = owner && unrestricted
  const practice = can(me, 'core.practice.manage')
  const install = can(me, 'core.modules.install')
  const active = modules.filter((m) => m.active)
  const seriesModules = active.filter((m) => owner && m.series)
  const boards = active.filter(
    (m) =>
      records &&
      m.quotaSeries &&
      m.permissions.includes('entries:read') &&
      quotaAdminForms.every((f) => can(me, formPermission(m.id, f, 'read'))),
  )
  const ledgers = active.filter((m) => m.invoicing && canBill(me, m.id))
  const portal = unrestricted && directory && calendar && manage && featureEnabled(me, 'portal')
  const visits =
    featureEnabled(me, 'visits') &&
    records &&
    calendar &&
    manage &&
    can(me, 'core.records.write') &&
    active.some(
      (m) =>
        m.id === 'physiotherapy' &&
        m.series &&
        m.permissions.includes('entries:read') &&
        m.permissions.includes('entries:write') &&
        can(me, formPermission(m.id, 'session', 'write')) &&
        m.forms.every((f) => can(me, formPermission(m.id, f.id, 'read'))),
    )
  const lab = session?.environment === 'test'
  const pages = [
    home,
    {
      id: 'calendar',
      label: 'Kalender',
      icon: CalendarDays,
      group: '',
      visible: calendar,
      demo: 'shared',
    },
    {
      id: 'patients',
      label: 'Patienten',
      icon: ContactRound,
      group: '',
      visible: directory,
      demo: 'shared',
      shortcut: 'Patientenliste',
      demoShortcut: 'Patientenliste',
    },
    {
      id: 'search',
      label: 'Aktensuche',
      icon: Search,
      group: '',
      visible: records,
      demo: 'shared',
      shortcut: 'Akten durchsuchen',
    },
    {
      id: 'tasks',
      label: 'Aufgaben',
      icon: ListChecks,
      group: '',
      visible: directory || can(me, 'core.workflows.manage'),
      demo: 'shared',
    },
    {
      id: 'today',
      label: 'Heute in der Praxis',
      icon: Sunrise,
      group: '',
      visible: directory,
      shortcut: 'Offene Vorgänge',
    },
    {
      id: 'series',
      label: 'Serienübersicht',
      icon: ClipboardList,
      group: 'Praxis',
      visible: seriesModules.length > 0,
      demo: 'preview',
    },
    {
      id: 'quotas',
      label: 'Kontingente',
      icon: CalendarClock,
      group: 'Praxis',
      visible: boards.length > 0,
      demo: 'preview',
      demoIcon: Clock3,
    },
    {
      id: 'billing',
      label: 'Rechnungen',
      icon: ReceiptText,
      group: 'Praxis',
      visible: ledgers.length > 0,
      demo: 'preview',
    },
    {
      id: 'documents',
      label: 'Dokumenteneingang',
      icon: Inbox,
      group: 'Praxis',
      visible: directory && can(me, 'core.documents.read') && can(me, 'core.documents.write'),
      demo: 'preview',
      shortcut: 'Dokumente zuordnen',
    },
    {
      id: 'kim',
      label: 'KIM-Postfach',
      icon: Mail,
      group: 'Praxis',
      visible:
        lab &&
        admin &&
        records &&
        can(me, 'core.records.write') &&
        can(me, 'core.export.run') &&
        featureEnabled(me, 'kim'),
      demo: 'preview',
    },
    {
      id: 'overview',
      label: 'Praxisübersicht',
      icon: ChartNoAxesCombined,
      group: 'Praxis',
      visible: admin && calendar,
      demo: 'preview',
      demoShortcut: 'Praxisübersicht',
    },
    {
      id: 'portal',
      label: 'Terminportal',
      icon: CalendarCheck,
      group: 'Praxis',
      visible: portal,
      demo: 'preview',
      shortcut: 'Terminanfragen',
    },
    { id: 'visits', label: 'Hausbesuche', icon: Route, group: 'Praxis', visible: visits },
    {
      id: 'planning',
      label: 'Wochenvergleich',
      icon: CalendarRange,
      group: 'Praxis',
      visible: admin && directory && calendar && manage && practice && featureEnabled(me, 'planning'),
    },
    {
      id: 'devices',
      label: 'Geräteeingang',
      icon: Cable,
      group: 'Praxis',
      visible: admin && directory && can(me, 'core.records.write') && featureEnabled(me, 'devices'),
    },
    {
      id: 'marketplace',
      label: 'Marktplatz',
      icon: Store,
      group: 'Verwaltung',
      visible: admin && install && featureEnabled(me, 'marketplace'),
    },
    {
      id: 'modules',
      label: 'Module',
      icon: LayoutGrid,
      group: 'Verwaltung',
      visible: install || can(me, 'core.records.read'),
      shortcut: 'Modulverwaltung',
    },
    {
      id: 'maintenance',
      label: 'Wartung',
      icon: Wrench,
      group: 'Verwaltung',
      visible: admin && practice && featureEnabled(me, 'maintenance'),
    },
    { id: 'rehearsal', label: 'Generalprobe', icon: ClipboardCheck, group: 'Verwaltung', visible: admin },
    { id: 'pilot', label: 'Pilotbetrieb', icon: ShieldCheck, group: 'Verwaltung', visible: admin },
    {
      id: 'settings',
      label: 'Einstellungen',
      icon: Settings2,
      group: 'Verwaltung',
      visible: true,
      demo: 'preview',
      shortcut: 'Kontoeinstellungen',
      demoShortcut: 'Einstellungen',
    },
    {
      id: 'audit',
      label: 'Änderungsprotokoll',
      icon: History,
      group: 'Konto',
      visible: can(me, 'core.audit.read'),
      demo: 'preview',
    },
    {
      id: 'followUps',
      label: 'Verlaufskontrollen',
      icon: ListChecks,
      group: 'Praxis',
      demo: 'preview',
    },
    { id: 'treatmentPlans', label: 'Behandlungspläne', icon: ClipboardList, group: 'Praxis', demo: 'preview' },
    { id: 'demoGroup', label: 'Gruppentherapie', icon: UsersRound, group: 'Praxis', demo: 'preview' },
    { id: 'demoClinic', label: 'Klinikübersicht', icon: Hospital, group: 'Praxis', demo: 'preview' },
    { id: 'demoReception', label: 'KI-Praxisempfang', icon: Headset, group: 'Praxis', demo: 'preview' },
    { id: 'demoAssistant', label: 'Gesprächsassistenz', icon: MessagesSquare, group: 'Praxis', demo: 'preview' },
    { id: 'demoMedication', label: 'E-Rezept und ePA', icon: Pill, group: 'Praxis', demo: 'preview' },
    { id: 'dmp', label: 'DMP & eHKS', icon: ClipboardList, group: 'Praxis', demo: 'preview' },
    {
      id: 'extensions',
      label: 'Erweiterungen',
      icon: Puzzle,
      group: 'Verwaltung',
      demo: 'preview',
      demoShortcut: 'Erweiterungen',
    },
  ] as const satisfies readonly Definition[]
  return { pages, owner, manage, create, install, lab, seriesModules, boards, ledgers }
}

type Entry = ReturnType<typeof registry>['pages'][number]
export type Page = Entry['id']
export type WorkspacePage = Extract<Entry, { visible: boolean }>['id']
type PreviewId = Extract<Entry, { demo: 'preview' }>['id']
export type PreviewProps = {
  users: User[]
  me: User
  modules: ModuleInfo[]
  practice: Practice
  openPatient: (id: string) => void
  openDocument: (patientId: string, documentId: string) => void
}
export type DemoPage = { id: PreviewId; view: ComponentType<PreviewProps> }
export type Section = Pick<Definition, 'label' | 'icon' | 'group' | 'shortcut'> &
  ({ id: WorkspacePage; view?: undefined } | DemoPage)

export function workspaceNavigation(
  me: User,
  modules: ModuleInfo[],
  session: Session | undefined,
  previews: readonly DemoPage[] = [],
) {
  const { pages, ...access } = registry(me, modules, session)
  const available = new Map<Page, Section>()
  for (const page of pages) {
    if (!('visible' in page) || !page.visible) continue
    const entry: Definition = page
    if (!session && entry.demo !== 'shared') continue
    available.set(page.id, { ...page, shortcut: session ? entry.shortcut : entry.demoShortcut })
  }
  // The demo supplies only read-only components for its specialty, in presentation order.
  // A missing preview must never fall through to the corresponding administrative view.
  if (!session) {
    for (const { id, view } of previews) {
      const entry: Definition | undefined = pages.find((item) => item.id === id)
      if (entry?.demo !== 'preview' || !view) continue
      available.set(id, {
        ...entry,
        id,
        icon: entry.demoIcon ?? entry.icon,
        group: entry.group === 'Konto' ? 'Verwaltung' : entry.group,
        shortcut: entry.demoShortcut,
        view,
      })
    }
  }
  const entries = [...available.values()]
  const sections = entries.filter((item) => item.group !== 'Konto')
  const account = entries.filter((item) => item.group === 'Konto')
  const shortcuts = sections.flatMap(({ id, icon, shortcut }) =>
    shortcut ? [{ id, icon, label: shortcut }] : [],
  )
  return {
    ...access,
    sections,
    account,
    shortcuts,
    has: (id: Page) => available.has(id),
    resolve: (id: Page): Section => available.get(id) ?? home,
  }
}
