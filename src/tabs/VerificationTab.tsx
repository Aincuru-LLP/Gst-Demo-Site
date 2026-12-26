import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckField, SelectField, TextField } from '../components/fields';
import Heading from '../components/Heading';
import Mandatory from '../components/Mandatory';
import Modal from '../components/Modal';
import OtpModal from '../components/OtpModal';
import { DEMO_PAN, OTP } from '../data/demo';
import { DSC_ONLY } from '../data/options';
import { today } from '../lib/dates';
import { FormContext, showFirstError, useForm } from '../lib/form';
import { notify, patchApp } from '../lib/store';
import { submitSingle } from '../lib/submit';
import { missingTabs } from '../lib/tabs';
import { Check, fullName, isOn, str } from '../lib/validate';
import type { TabProps } from '../pages/RegistrationForm';
import SignerDialog from './SignerDialog';

type Way = 'dsc' | 'evc';
const B_TEXT = 'Person eligible for composition levy under Section 10(2A)';

export default function VerificationTab({ app, back, open }: TabProps) {
  const form = useForm({ ...app.verification, agree: false });
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [step, setStep] = useState<'' | 'turnover' | 'mismatch' | 'warning' | 'sign' | 'otp'>('');
  const [way, setWay] = useState<Way>('dsc');
  const { v } = form;
  const b = app.business;
  const name = (s: (typeof app.signatories)[number]) => `${fullName(s)} [${str(s.pan) || str(s.passport)}]`;
  const signatory = app.signatories.find((s) => name(s) === v.signatory);
  const dscOnly = DSC_ONLY.includes(str(b.constitution));
  const composition = isOn(b.composition);

  /** Reasons for which the portal refuses the application, in the order it reports them. */
  const refusal = (): string => {
    const missing = missingTabs(app);
    if (missing.length) return `Mandatory details are not entered or completed in: ${missing.map((t) => t.label).join(', ')}. Please complete them to submit the application.`;
    if (b.rule14a === 'Yes' && app.aadhaar.opted === false) return 'It is mandatory to do Aadhaar Authentication to avail option under Rule 14A (as selected in Business Details tab). Kindly change the said category in Business Details tab or opt for Aadhaar Authentication to proceed further.';
    if (b.rule14a === 'Yes' && app.pan === DEMO_PAN.rule14a) return `You have availed or filed a registration application under Rule 14A in ${app.state} for this PAN. You may select 'No' in the 'Option for registration under Rule 14A' field in the Business Details tab to continue.`;
    if (b.rule14b === 'Yes' && app.pan === DEMO_PAN.rule14b) return `You have availed or filed a registration application under Rule 14B in ${app.state} for this PAN. You may select 'No' in the Option for Registration under Rule 14B field on the Business Details tab to continue.`;
    if (b.rule14b === 'Yes' && app.pan === DEMO_PAN.section29) return 'Application cannot be submitted as proceedings under Section 29 have been initiated or a voluntary cancellation application is filed for the GSTIN where taxpayer has physical presence.';
    return '';
  };
  const go = (chosen: Way) => {
    if (chosen === 'dsc') return setStep('warning');
    notify(`${str(signatory?.email)} / ${str(signatory?.mobile)}`, 'OTP for EVC', `Your OTP to submit ${app.trn} is ${OTP.evc}.`);
    setStep('otp');
  };
  const submit = (chosen: Way) => {
    setWay(chosen);
    const c = new Check(v);
    if (!v.agree) c.add('agree', 'You are mandatory required to accept the declaration');
    c.need('signatory', 'Name of Authorized Signatory', 'Select').need('place', 'Place');
    form.setErrors(c.errors);
    const text = refusal();
    setError(text);
    if (text || Object.keys(c.errors).length) return showFirstError();
    if (composition && app.pan === DEMO_PAN.turnover) return setStep('turnover');
    if (composition && app.pan === DEMO_PAN.mismatch) return setStep('mismatch');
    go(chosen);
  };
  const finish = () => {
    const done = { ...app, verification: { ...v, date: today(), signedWith: way.toUpperCase() } };
    patchApp(app.trn, { verification: done.verification, done: { ...app.done, verification: true } });
    submitSingle(done);
    navigate('/registration/acknowledgement');
  };
  const other = b.compCategory === 'B' ? 'NA' : B_TEXT;
  const mine = b.compCategory === 'B' ? B_TEXT : 'Category A (Section 10(1))';
  return (
    <FormContext value={form}>
      <Mandatory />
      <Heading icon="tick">Verification</Heading>
      <div className="band p-3"><CheckField name="agree" label="I hereby solemnly affirm and declare that the information given herein above is true and correct to the best of my knowledge and belief and nothing has been concealed therefrom." /></div>
      <div className="grid md:grid-cols-2 gap-5 p-3"><SelectField name="signatory" label="Name of Authorized Signatory" required options={app.signatories.map(name)} /><TextField name="place" label="Place" required /></div>
      <div className="grid md:grid-cols-2 gap-5 p-3 band"><div><div>Designation / Status<span className="req">*</span></div><div className="mt-1">{str(signatory?.designation) || '-'}</div></div><div><div>Date<span className="req">*</span></div><div className="mt-1">{today()}</div></div></div>
      <p className="p-3">ⓘ Please review all details furnished in the application carefully and update them, wherever required, before proceeding with verification and submission.</p>
      {dscOnly && <p className="px-3">ⓘ DSC is compulsory for Companies &amp; LLP</p>}
      <div className="actions"><button type="button" className="btn" onClick={back}>Back</button><button type="button" className="btn primary" onClick={() => submit('dsc')}>Submit with DSC</button><button type="button" className="btn primary" disabled={dscOnly} onClick={() => submit('evc')}>Submit with EVC</button></div>
      {error && <div className="bad-box" role="alert">{error}</div>}
      {step === 'turnover' && <Modal title="Warning" actions={<button type="button" className="btn primary" onClick={() => open('business')}>Modify</button>}>
        <p>Your annual aggregate turnover for the previous Financial Year under PAN {app.pan} is 2,50,00,000.00. Based on category selected for registrations linked to the PAN, your annual aggregate turnover has exceeded the quantum specified. Hence, you are not allowed to opt for composition scheme.</p>
        <p>To continue your registration as Normal Taxpayer <button type="button" className="link" onClick={() => { patchApp(app.trn, { business: { ...b, composition: false, compCategory: '', compManufacturer: false, compSupplier: false, compOther: false, compDeclare: false }, compositionConfirmed: false }); open('business'); }}>'click here'</button>. To make changes to your application, click 'MODIFY'.</p>
        <p>Please note that if you apply for registration as Normal Taxpayer, other GSTINs under this PAN, if any will also be opted out of Composition Levy.</p></Modal>}
      {step === 'mismatch' && <Modal title="Warning" wide onClose={() => setStep('')} actions={<><button type="button" className="btn" onClick={() => setStep('')}>Cancel</button><button type="button" className="btn primary" onClick={() => go(way)}>Proceed</button></>}>
        <p>You have selected Category of Registered Person as {mine} for composition scheme. As per records, other composition registrations on same PAN having different category which is/are as follows:</p>
        <table className="table boxed"><thead><tr><th>GSTIN/ARN</th><th>Category(s)</th></tr></thead><tbody><tr><td>24{app.pan}1ZN</td><td>{other}</td></tr></tbody></table>
        <p>As per GST Law, all the GSTINs/ARN should belong to same category. Kindly update categories for the GSTINs through non-core amendment application.</p><p>You may click on Proceed if you wish to submit the application or click on cancel if you want to modify the application.</p></Modal>}
      {step === 'warning' && <Modal title="Warning" onClose={() => setStep('')} actions={<><button type="button" className="btn" onClick={() => setStep('')}>Cancel</button><button type="button" className="btn primary" onClick={() => setStep('sign')}>Proceed</button></>}><p>These informations are being collected under the Provisions of the Proposed Goods and Services Tax Act, 2017. Since All filled information along with annexure are subject to verification in the GST regime, therefore, in case of misleading / wrong / incorrect information with / without evidence shall attract provisions of cancellation as per the Provisions of Proposed Goods and Services Tax Act, 2017</p></Modal>}
      {step === 'sign' && <SignerDialog pan={str(signatory?.pan) || app.pan} onSigned={finish} onClose={() => setStep('')} />}
      {step === 'otp' && <OtpModal sentTo="OTP has been sent to your Email and Mobile number registered at the GST portal" label="Please enter OTP" expected={OTP.evc} action="Validate OTP" cancel="Close" onDone={finish} onClose={() => setStep('')} />}
    </FormContext>
  );
}
