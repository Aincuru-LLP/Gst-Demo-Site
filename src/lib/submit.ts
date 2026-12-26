import { selectedPeople } from './people';
import { createApp, findApp, newArn, newTrn, notify, patchApp } from './store';
import type { Application } from './types';
import { isOn } from './validate';

export function finishWithArn(trn: string): void {
  const app = findApp(trn);
  if (!app || app.arn) return;
  const arn = newArn(app.state);
  patchApp(trn, { arn, status: 'Pending for Processing' });
  notify(app.email, 'ARN generated', `Application Reference Number (ARN) ${arn} was generated for ${app.legalName}. This is a demo number.`, '/registration/track');
}

export function sendLinks(app: Application): void {
  patchApp(app.trn, { linkSent: Date.now() });
  selectedPeople(app).filter((p) => !app.ekyc[p.key]).forEach((p) =>
    notify(`${p.email} / ${p.mobile}`, 'Aadhaar authentication link', `${p.name}, complete your e-KYC for ${app.trn}. The link is valid for 15 days.`, `/ekyc/${app.trn}/${p.key}`));
}

export function submitSingle(app: Application): void {
  const aadhaar = app.business.rule14b !== 'Yes' && app.aadhaar.opted !== false;
  const rule14b = app.business.rule14b === 'Yes';
  patchApp(app.trn, { status: aadhaar ? 'Pending for Aadhaar e-KYC Authentication' : 'Pending for Validation' });
  notify(app.email, 'Application submitted', `Thank you for submission of ${app.trn}. The acknowledgement follows in the next 15 minutes.`);
  if (aadhaar) sendLinks(app);
  else if (rule14b) finishWithArn(app.trn);
}

export const masterHasDetails = (app: Application): boolean => Object.keys(app.done).length > 0
  || !!app.business.tradeName || !!app.business.constitution || app.promoters.length > 0 || app.signatories.length > 0
  || isOn(app.representative.exists) || app.goods.length > 0 || app.services.length > 0;

/** One TRN per State, each with a copy of the Common Registration Information. */
export function submitMaster(app: Application): void {
  const made = app.states.map((state) => createApp(
    { trn: newTrn(state), kind: 'single', legalName: app.legalName, pan: app.pan, email: app.email, mobile: app.mobile, state, district: '', states: [state] },
    {
      business: { ...app.business }, tradeNames: app.tradeNames, existing: app.existing, promoters: app.promoters, signatories: app.signatories,
      representative: app.representative, goods: app.goods, services: app.services, fromMaster: true, asked: true,
      done: app.goods.length || app.services.length ? { goods: true } : {},
    },
  ));
  patchApp(app.trn, { status: 'Submitted' });
  notify(app.email, 'State specific TRNs generated', made.map((m) => `${m.state}: ${m.trn}`).join(' | '), '/registration/new?mode=trn');
}
