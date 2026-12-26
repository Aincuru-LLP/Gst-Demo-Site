import { COMPANIES, FLLP, LLP } from '../data/options';
import { pinStates } from '../data/geo';
import { parse } from './dates';
import type { Errors, Values } from './types';

export const RE = {
  pan: /^[A-Z]{5}\d{4}[A-Z]$/,
  mobile: /^[6-9]\d{9}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  pin: /^[1-9]\d{5}$/,
  gstin: /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z][A-Z][0-9A-Z]$/,
};
export const str = (v: unknown): string => (typeof v === 'string' ? v : '');
export const isOn = (v: unknown): boolean => v === true || v === 'Yes';

/** Collects one message per field; the first problem of a field wins. */
export class Check {
  errors: Errors = {};
  constructor(private v: Values) {}
  add(key: string, message: string): this { this.errors[key] ??= message; return this; }
  need(key: string, label: string, verb = 'Enter'): this {
    const value = this.v[key];
    return value === undefined || value === '' || value === false || (Array.isArray(value) && !value.length) ? this.add(key, `${verb} ${label}`) : this;
  }
  match(key: string, re: RegExp, message: string): this {
    const value = str(this.v[key]);
    return value && !re.test(value) ? this.add(key, message) : this;
  }
  date(key: string, label: string, opts: { past?: boolean; optional?: boolean } = {}): this {
    const value = str(this.v[key]);
    if (!value) return opts.optional ? this : this.add(key, `Enter ${label}`);
    const d = parse(value);
    if (!d) return this.add(key, `Enter valid ${label} in DD/MM/YYYY format`);
    return opts.past && d > new Date() ? this.add(key, `${label} cannot be a future date`) : this;
  }
  mobileAndEmail(mobile = 'mobile', email = 'email'): this {
    return this.need(mobile, 'Mobile Number').match(mobile, RE.mobile, 'Enter valid Mobile Number')
      .need(email, 'Email Address').match(email, RE.email, 'Enter valid Email Address');
  }
}

export function checkAddress(v: Values, c: Check, fixedState?: string): void {
  const abroad = str(v.country) && v.country !== 'India';
  c.need('pin', abroad ? 'ZIP Code' : 'PIN Code');
  if (!fixedState) c.need('state', 'State');
  if (!abroad) {
    c.match('pin', RE.pin, 'Enter valid PIN Code');
    const states = pinStates(str(v.pin));
    const state = (fixedState ?? str(v.state)).toLowerCase();
    if (state && states.length && !states.some((s) => s.toLowerCase() === state)) c.add('pin', 'PIN Code does not belong to the selected State');
  }
  c.need('district', 'District').need('city', 'City / Town / Village').need('road', 'Road / Street').need('building', 'Building No. / Flat No.');
}

/** Promoter/partner and authorised signatory share one form. */
export function checkPerson(v: Values, kind: 'promoter' | 'signatory', constitution: string, master = false): Errors {
  const c = new Check(v);
  const citizen = v.citizen !== false;
  if (master) { // Common Registration Information: only the identity link is compulsory
    c.need('firstName', 'First Name');
    if (citizen) c.need('pan', 'Permanent Account Number (PAN)');
    else c.need('passport', 'Passport Number');
    c.match('pan', RE.pan, 'Enter valid PAN').match('mobile', RE.mobile, 'Enter valid Mobile Number').match('email', RE.email, 'Enter valid Email Address').date('dob', 'Date of Birth', { past: true, optional: true });
    return c.errors;
  }
  c.need('firstName', 'First Name').need('fatherFirstName', 'First Name').date('dob', 'Date of Birth', { past: true })
    .mobileAndEmail().need('gender', 'Gender', 'Select').need('designation', 'Designation / Status');
  const dob = parse(str(v.dob));
  if (dob && kind === 'signatory' && new Date(dob.getFullYear() + 18, dob.getMonth(), dob.getDate()) > new Date()) c.add('dob', 'Authorized Signatory must be at least 18 years old');
  const dinNeeded = COMPANIES.includes(constitution) || (constitution === LLP && isOn(v.designatedPartner));
  if (dinNeeded && kind === 'promoter') c.need('din', 'Director Identification Number');
  c.match('din', /^\d{8}$/, 'Enter valid 8 digit Director Identification Number');
  if (citizen) c.need('pan', 'Permanent Account Number (PAN)');
  else c.need('passport', 'Passport Number');
  c.match('pan', RE.pan, 'Enter valid PAN');
  checkAddress(v, c);
  if (kind === 'signatory') c.need('proofType', 'Proof of details of authorized signatory', 'Select').need('proofFile', 'Proof of details of authorized signatory', 'Upload');
  c.need('photo', 'Photograph', 'Upload');
  return c.errors;
}
export const usesDesignated = (constitution: string): boolean => constitution === LLP || constitution === FLLP;
export const fullName = (v: Values): string => [v.firstName, v.middleName, v.lastName].map(str).filter(Boolean).join(' ');
