import type { Application, Values } from './types';
import { fullName, isOn, str } from './validate';

export interface Person { key: string; name: string; citizen: boolean; promoter: boolean; primary: boolean; designation: string; email: string; mobile: string; values: Values }

/** Who the Aadhaar tab lists: the primary signatory first, then each promoter who is someone else. */
export function aadhaarPeople(app: Application): Person[] {
  const person = (v: Values, key: string, promoter: boolean, primary: boolean): Person =>
    ({ key, name: fullName(v), citizen: v.citizen !== false, promoter, primary, designation: str(v.designation), email: str(v.email), mobile: str(v.mobile), values: v });
  const same = (a: Values, b: Values) => (str(a.pan) ? a.pan === b.pan : !!str(a.passport) && a.passport === b.passport);
  const pas = app.signatories.find((s) => isOn(s.primary));
  const rows = app.promoters.map((p, i) => ({ p, i })).filter(({ p }) => !pas || !same(p, pas)).map(({ p, i }) => person(p, `P${i + 1}`, true, false));
  return pas ? [person(pas, 'S1', app.promoters.some((p) => same(p, pas)), true), ...rows] : rows;
}

export function selectedPeople(app: Application): Person[] {
  const chosen = Array.isArray(app.aadhaar.people) ? app.aadhaar.people : [];
  return aadhaarPeople(app).filter((p) => p.primary || chosen.includes(p.key));
}
