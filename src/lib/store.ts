import { useSyncExternalStore } from 'react';
import { STATE_CODES } from '../data/geo';
import { inDays, now, today } from './dates';
import type { Application, Database, Message, TabId, Values } from './types';

const KEY = 'gst-demo-react-v1';
const EMPTY: Database = { apps: [], session: '', pending: null, messages: [], serial: 1 };

function load(): Database {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Database> | null;
    return saved && Array.isArray(saved.apps) ? { ...EMPTY, ...saved } : EMPTY;
  } catch {
    return EMPTY; // unreadable storage: start clean
  }
}

let db = load();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const getDb = (): Database => db;
export function setDb(change: (d: Database) => Database): void {
  db = change(db);
  localStorage.setItem(KEY, JSON.stringify(db));
  emit();
}
window.addEventListener('storage', (e) => {
  if (e.key === KEY || e.key === null) { db = load(); emit(); }
});

export function useDb(): Database {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, getDb);
}

export const findApp = (trn: string): Application | undefined => db.apps.find((a) => a.trn === trn);

/** The application opened with a TRN. Pages that use this are only shown while one is open. */
export function useApp(): Application {
  const app = useDb().apps.find((a) => a.trn === db.session);
  if (!app) throw new Error('No application is open');
  return app;
}

export function patchApp(trn: string, patch: Partial<Application>): void {
  setDb((d) => ({ ...d, apps: d.apps.map((a) => (a.trn === trn ? { ...a, ...patch, modified: today() } : a)) }));
}
export function saveTab(app: Application, tab: TabId, patch: Partial<Application>, done = true): void {
  patchApp(app.trn, { ...patch, done: { ...app.done, ...patch.done, [tab]: done } });
}

export function notify(to: string, subject: string, body: string, link?: string): void {
  setDb((d) => {
    const message: Message = { id: (d.messages[0]?.id ?? 0) + 1, at: now(), to, subject, body, link };
    return { ...d, messages: [message, ...d.messages].slice(0, 60) };
  });
}

const year = () => today().slice(8);
function nextSerial(): number {
  const n = db.serial;
  setDb((d) => ({ ...d, serial: n + 1 }));
  return n;
}
export const newTrn = (state: string): string => `${STATE_CODES[state] ?? '99'}${year()}${String(nextSerial()).padStart(8, '0')}TRN`;
export const newMasterTrn = (): string => `M${today().slice(3, 5)}${year()}${String(nextSerial()).padStart(7, '0')}TRN`;
export const newArn = (state: string): string =>
  `AA${STATE_CODES[state] ?? '99'}${today().slice(3, 5)}${year()}${String(nextSerial()).padStart(6, '0')}K`;

export function createApp(base: Pick<Application, 'trn' | 'kind' | 'legalName' | 'pan' | 'email' | 'mobile' | 'state' | 'district' | 'states'>, extra: Partial<Application> = {}): Application {
  const app: Application = {
    created: today(), expiry: inDays(15), modified: today(), status: 'Draft',
    business: { district: base.district } as Values, tradeNames: [], existing: [], challans: [], compositionConfirmed: false,
    promoters: [], signatories: [], representative: {}, principal: {}, places: [], placeCount: '', goods: [], services: [],
    banks: [], bankCount: '0', stateInfo: {}, aadhaar: {}, verification: {}, done: {}, asked: false, fromMaster: false,
    notice: '', arn: '', ekyc: {}, linkSent: 0, ...base, ...extra,
  };
  setDb((d) => ({ ...d, apps: [...d.apps, app] }));
  return app;
}
export const resetDemo = (): void => setDb(() => EMPTY);
