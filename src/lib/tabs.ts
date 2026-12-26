import type { IconName } from '../components/Icon';
import { CA_MANDATORY } from '../data/options';
import type { Application, TabId } from './types';
import { isOn } from './validate';

export const TABS: { id: TabId; label: string; icon: IconName; weight: number }[] = [
  { id: 'business', label: 'Business Details', icon: 'business', weight: 16 },
  { id: 'promoters', label: 'Promoter / Partners', icon: 'person', weight: 14 },
  { id: 'signatory', label: 'Authorized Signatory', icon: 'signatory', weight: 14 },
  { id: 'representative', label: 'Authorized Representative', icon: 'representative', weight: 0 },
  { id: 'principal', label: 'Principal Place of Business', icon: 'pin', weight: 20 },
  { id: 'additional', label: 'Additional Places of Business', icon: 'pins', weight: 0 },
  { id: 'goods', label: 'Goods and Services', icon: 'goods', weight: 14 },
  { id: 'bank', label: 'Bank Accounts', icon: 'bank', weight: 0 },
  { id: 'state', label: 'State Specific Information', icon: 'state', weight: 6 },
  { id: 'aadhaar', label: 'Aadhaar Authentication', icon: 'card', weight: 16 },
  { id: 'verification', label: 'Verification', icon: 'tick', weight: 0 },
];
const MASTER: TabId[] = ['business', 'promoters', 'signatory', 'representative', 'goods'];

export const tabsOf = (app: Application) => TABS.filter((t) => (app.kind === 'master' ? MASTER.includes(t.id) : t.id !== 'aadhaar' || app.business.rule14b !== 'Yes'));

const mandatory = (app: Application, id: TabId): boolean =>
  ['business', 'promoters', 'signatory', 'principal', 'goods', 'aadhaar'].includes(id)
  || (id === 'additional' && isOn(app.principal.hasAdditional)) || (id === 'state' && CA_MANDATORY.includes(app.state));

export const missingTabs = (app: Application) => tabsOf(app).filter((t) => mandatory(app, t.id) && !app.done[t.id]);

export function profile(app: Application): number {
  const counted = tabsOf(app).filter((t) => t.weight);
  const sum = (list: typeof counted) => list.reduce((n, t) => n + t.weight, 0);
  return missingTabs(app).length ? Math.min(99, Math.round((sum(counted.filter((t) => app.done[t.id])) / sum(counted)) * 100)) : 100;
}
