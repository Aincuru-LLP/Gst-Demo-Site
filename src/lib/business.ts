import { GSTIN_APPROVAL } from '../data/demo';
import { STATE_CODES } from '../data/geo';
import { CIN, OPC, REASON } from '../data/options';
import { inDays, parse } from './dates';
import type { Application, Errors, Existing, Values } from './types';
import { Check, isOn, RE, str } from './validate';

export const TAXES: [key: string, label: string][] = [['Igst', 'Integrated Tax'], ['Cgst', 'Central Tax'], ['Sgst', 'UT Tax/ State Tax'], ['Cess', 'CESS']];

/** The options that decide the reason for registration on their own. */
export const fixedReason = (v: Values): string =>
  v.rule14b === 'Yes' ? REASON.rule14b : isOn(v.sezUnit) ? REASON.sezUnit : isOn(v.sezDev) ? REASON.sezDev : isOn(v.ecom95) ? REASON.ecom95 : '';

/** Switches that exclude each other, applied after one of them changed. */
export function settle(v: Values, changed: string): Values {
  const out = { ...v };
  const on = isOn(v[changed]);
  if (changed === 'rule14b' && on) Object.assign(out, { rule14a: 'No', decl14a: false, casual: false, composition: false, sezUnit: false, sezDev: false, ecom95: false });
  if (changed === 'rule14a' && on) { Object.assign(out, { rule14b: 'No', decl14b: false }); if (out.reason === REASON.isd) out.reason = ''; }
  if (changed === 'sezUnit' && on) Object.assign(out, { sezDev: false });
  if (changed === 'sezDev' && on) Object.assign(out, { sezUnit: false });
  if (['sezUnit', 'sezDev'].includes(changed) && on) Object.assign(out, { casual: false, composition: false, ecom95: false, rule14b: 'No' });
  if (['casual', 'composition', 'ecom95'].includes(changed) && on) out.rule14b = 'No';
  if (changed === 'composition' && on) out.casual = false;
  if (changed === 'casual' && on) out.composition = false;
  const reason = fixedReason(out);
  if (reason) out.reason = reason;
  else if ([REASON.rule14b, REASON.sezUnit, REASON.sezDev, REASON.ecom95].includes(str(out.reason))) out.reason = '';
  if (out.reason === REASON.voluntary && !isOn(out.casual)) out.liabilityDate = '';
  return out;
}

export function existingError(row: Existing): string {
  if (row.type !== 'GSTIN') return '';
  if (!RE.gstin.test(row.number) || !GSTIN_APPROVAL[row.number]) return 'Please Enter Valid Registration Number';
  return GSTIN_APPROVAL[row.number] === row.date ? '' : 'The Date of Approval entered does not match the Date of Approval of Registration for the GSTIN.';
}

function homeGstin(c: Check, app: Application, gstin: string): void {
  c.need('homeGstin', 'GSTIN where you have physical presence in other state').match('homeGstin', RE.gstin, 'Enter valid GSTIN');
  if (!gstin || c.errors.homeGstin) return;
  if (gstin.startsWith('97')) c.add('homeGstin', 'GSTIN belonging to Other Territory (State Code 97) cannot be used');
  else if (gstin.slice(2, 12) !== app.pan) c.add('homeGstin', 'GSTIN should belong to the same PAN as the applicant');
  else if (gstin.startsWith(STATE_CODES[app.state])) c.add('homeGstin', 'GSTIN should belong to a State/UT other than the State/UT of this application');
}

export function checkBusiness(v: Values, app: Application): Errors {
  const c = new Check(v);
  const constitution = str(v.constitution);
  if (app.kind === 'master') return c.date('commencementDate', 'Date of commencement of Business', { optional: true }).errors;
  c.need('constitution', 'Constitution of Business', 'Select').need('district', 'District', 'Select');
  if (constitution === 'Others') c.need('constitutionOther', 'Others (Please specify)');
  if (isOn(v.casual)) {
    c.date('casualFrom', 'Period for which registration is required');
    const from = parse(str(v.casualFrom));
    if (from && from < parse(inDays(5))!) c.add('casualFrom', 'A casual taxable person has to apply at least five days prior to the commencement of business');
    for (const [k, label] of TAXES) c.need(`turnover${k}`, label).need(`liability${k}`, label);
  }
  if (isOn(v.composition)) {
    c.need('compCategory', 'Category of Registered Person', 'Select');
    if (v.compCategory === 'A' && !v.compManufacturer && !v.compSupplier && !v.compOther) c.add('compCategory', 'Select at least one option under Category A');
    if (!v.compDeclare) c.add('compDeclare', 'You are mandatory required to accept the declaration');
  }
  if (isOn(v.sezUnit) || isOn(v.sezDev)) {
    c.need('sezName', 'name of SEZ', 'Select').need('sezAuthority', 'Designation of Approving Authority').need('sezEntity', 'SEZ entity ID')
      .need('sezOrder', 'Approval Order Number').date('sezOrderDate', 'Approval Date of Order', { past: true }).date('sezFrom', 'From date').date('sezTo', 'To date').need('sezLoa', 'Letter Of Approval', 'Upload');
    const from = parse(str(v.sezFrom)), to = parse(str(v.sezTo)), t = new Date();
    if (to && to > new Date(t.getFullYear() + 10, t.getMonth(), t.getDate())) c.add('sezTo', 'Period of Validity cannot be more than 10 years from the current date');
    if (from && to && to < from) c.add('sezTo', 'To date cannot be earlier than From date');
  }
  if (isOn(v.ecom95)) {
    if (!v.ecomPresence) c.add('ecomPresence', 'It is mandatory to select one of the options');
    if (v.ecomPresence === 'No') c.need('repFirstName', 'First Name').mobileAndEmail('repMobile', 'repEmail').need('repPan', 'Permanent Account Number (PAN)').match('repPan', RE.pan, 'Enter valid PAN');
  }
  for (const [rule, decl] of [['rule14a', 'decl14a'], ['rule14b', 'decl14b']]) {
    if (!v[rule]) c.add(rule, 'It is mandatory to select one of the options');
    else if (v[rule] === 'Yes' && !v[decl]) c.add(decl, 'You are mandatory required to accept the declaration');
  }
  if (v.rule14b === 'Yes') homeGstin(c, app, str(v.homeGstin));
  c.need('reason', 'Reason to obtain registration', 'Select').date('commencementDate', 'Date of commencement of Business');
  if (v.reason !== REASON.voluntary) c.date('liabilityDate', 'Date on which liability to register arises');
  if (constitution === OPC && !app.existing.some((e) => e.type === CIN)) c.add('existing', `${CIN} is mandatory for One Person Company. Add it under Indicate Existing Registrations.`);
  if (app.existing.some(existingError)) c.add('existing', 'Correct or delete the registration marked above.');
  if (constitution && constitution !== 'Proprietorship') c.need('proofType', 'Proof of Constitution of Business', 'Select').need('proofFile', 'Proof of Constitution of Business', 'Upload');
  return c.errors;
}
