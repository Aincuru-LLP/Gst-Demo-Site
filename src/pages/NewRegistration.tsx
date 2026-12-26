import { useId, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Captcha, { newCaptcha } from '../components/Captcha';
import ExistingRegistrations from '../components/ExistingRegistrations';
import { SelectField, TextField } from '../components/fields';
import Icon from '../components/Icon';
import Layout from '../components/Layout';
import Mandatory from '../components/Mandatory';
import Steps from '../components/Steps';
import { PAN_REGISTRATIONS, OTP } from '../data/demo';
import { getDistricts } from '../data/indiaStates';
import { STATE_CODES } from '../data/geo';
import { parse } from '../lib/dates';
import { FormContext, showFirstError, useForm } from '../lib/form';
import { findApp, notify, setDb } from '../lib/store';
import type { Application, Pending } from '../lib/types';
import { Check, RE, str } from '../lib/validate';

const STATES = Object.keys(STATE_CODES).sort();
const KINDS = ['Taxpayer', 'Tax Deductor', 'Tax Collector (e-Commerce)', 'GST Practitioner', 'Non Resident Taxable Person', 'United Nation Body', 'Consulate or Embassy of Foreign Country', 'Other Notified Person'];

export default function NewRegistration({ kind }: { kind: Application['kind'] }) {
  const master = kind === 'master';
  const heading = master ? 'Multi-State Registration' : 'New Registration';
  const trnLabel = master ? 'Master Temporary Reference Number (Master TRN)' : 'Temporary Reference Number (TRN)';
  const [params, setParams] = useSearchParams();
  const trnMode = params.get('mode') === 'trn';
  const navigate = useNavigate();
  const id = useId();
  const [captcha, setCaptcha] = useState(newCaptcha);
  const [states, setStates] = useState<string[]>([]);
  const [listing, setListing] = useState(false);
  const form = useForm({ iam: master ? 'Taxpayer' : '' });
  const { v } = form;

  const refresh = () => { setCaptcha(newCaptcha()); form.set('captcha', ''); };
  const switchMode = (trn: boolean) => { form.reset({ iam: master ? 'Taxpayer' : '' }); setStates([]); setCaptcha(newCaptcha()); setParams(trn ? { mode: 'trn' } : {}); };

  const sendOtp = (pending: Pending) => {
    setDb((d) => ({ ...d, pending }));
    if (pending.step === 'new') {
      notify(str(v.mobile), 'Mobile OTP', `Your OTP for Part A is ${OTP.mobile}. It is valid for 10 minutes.`);
      notify(str(v.email), 'Email OTP', `Your OTP for Part A is ${OTP.email}. It is valid for 10 minutes.`);
    } else notify(str(v.email), 'Mobile / Email OTP', `Your OTP to open ${pending.trn} is ${OTP.trn}. It is valid for 10 minutes.`);
    navigate('/registration/verify');
  };
  const start = () => sendOtp({ step: 'new', kind, form: v, states: master ? states : [str(v.state)], trn: '' });

  const proceed = () => {
    const c = new Check(v);
    if (trnMode) {
      const trn = str(v.trn).trim().toUpperCase();
      c.need('trn', trnLabel).need('email', 'Email Address').match('email', RE.email, 'Enter valid Email Address');
      if (trn && !c.errors.email) {
        const app = findApp(trn);
        const expired = app && app.status === 'Draft' && (parse(app.expiry)?.getTime() ?? 0) + 864e5 < Date.now();
        if (!app || app.kind !== kind) c.add('trn', `Enter valid ${trnLabel}`);
        else if (expired) c.add('trn', 'This TRN has expired. Please start a new registration.');
        else if (app.email.toLowerCase() !== str(v.email).trim().toLowerCase()) c.add('email', 'Email Address does not match with the TRN');
      }
    } else {
      c.need('iam', 'the type of taxpayer', 'Select');
      if (v.iam && v.iam !== 'Taxpayer') c.add('iam', 'This demo covers registration as Taxpayer only');
      if (master) {
        if (!states.length) c.add('state', 'Select State/UT');
        else if (states.length === 1) c.add('state', 'If registration is sought in only one State/UT kindly use the existing registration facility');
      } else c.need('state', 'State / UT', 'Select').need('district', 'District', 'Select');
      c.need('legalName', 'Legal Name of the Business').need('pan', 'Permanent Account Number (PAN)').match('pan', RE.pan, 'Enter valid PAN').mobileAndEmail();
    }
    c.need('captcha', 'the characters shown in the image');
    if (v.captcha && v.captcha !== captcha) c.add('captcha', 'Enter valid Letters shown in the image');
    form.setErrors(c.errors);
    if (Object.keys(c.errors).length) { showFirstError(); return; }
    if (trnMode) sendOtp({ step: 'trn', kind, form: v, states: [], trn: str(v.trn).trim().toUpperCase() });
    else if (!master && PAN_REGISTRATIONS[str(v.pan)]) setListing(true);
    else start();
  };

  const captchaField = (
    <>
      <TextField name="captcha" label="Type the characters you see in the image below" required placeholder="Enter characters as displayed in the CAPTCHA image" maxLength={6} />
      <Captcha code={captcha} onRefresh={refresh} />
    </>
  );
  return (
    <Layout crumbs={[['Home', '/'], [master ? 'Multi-State Registration' : 'Registration']]}>
      {listing ? <ExistingRegistrations pan={str(v.pan)} rows={PAN_REGISTRATIONS[str(v.pan)]} onCancel={() => setListing(false)} onProceed={start} /> : (
        <div className="max-w-lg mx-auto">
          <Steps step={1} />
          <h1 className="text-[15px] border-b border-[#ddd] pb-2">{heading}</h1>
          <Mandatory />
          <div className="flex flex-wrap gap-4 my-3" role="radiogroup" aria-label="Type of access">
            {[[false, 'New Registration'], [true, trnLabel]].map(([trn, text], i) => (
              <span key={i} className="inline-flex gap-1.5 items-center"><input id={`${id}${i}`} type="radio" name="access" checked={trnMode === trn} onChange={() => switchMode(trn as boolean)} /><label htmlFor={`${id}${i}`}>{text}</label></span>
            ))}
          </div>
          <FormContext value={form}>
            <div className="space-y-3">
              {trnMode ? (
                <>
                  <TextField name="trn" label={trnLabel} required mode="upper" maxLength={20} />
                  <TextField name="email" label="Email Address" required info="Enter the e-mail address given while generating the TRN" />
                </>
              ) : (
                <>
                  <SelectField name="iam" label="I am a" required info="Select the type of taxpayer" options={KINDS} disabled={master} />
                  {master && <p className="hint">ⓘ Multi-State Registration is only enabled for Normal Taxpayers</p>}
                  {master ? (
                    <>
                      <SelectField name="state" label="State/UT" required options={STATES} off={states} onValue={(s) => { if (s && !states.includes(s)) setStates([...states, s]); form.set('state', ''); }} />
                      {states.length > 0 && <div><div>Selected States/UTs ({states.length})</div><div className="flex flex-wrap gap-1 mt-1">{states.map((s) => <span key={s} className="bg-[#eee] px-2 py-1">{s} <button type="button" aria-label={`Remove ${s}`} onClick={() => setStates(states.filter((x) => x !== s))}>✕</button></span>)}</div></div>}
                      <p className="hint">ⓘ Multiple States/UTs can be selected but only one registration can be applied for a particular State/UT using one Master TRN</p>
                    </>
                  ) : (
                    <>
                      <SelectField name="state" label="State / UT" required info="Select the State or Union Territory where you want to register" options={STATES} onValue={() => form.set('district', '')} />
                      <SelectField name="district" label="District" required options={getDistricts(str(v.state))} />
                    </>
                  )}
                  <TextField name="legalName" label="Legal Name of the Business" required info="As mentioned in PAN" />
                  <TextField name="pan" label="Permanent Account Number (PAN)" required mode="upper" maxLength={10} />
                  <p className="hint">ⓘ If you don't have PAN, apply for it with the Income Tax Department first. Eg: ABCDE1234X</p>
                  <TextField name="email" label="Email Address" required prefix={<Icon name="mail" size={12} />} />
                  <p className="hint">ⓘ OTP will be sent to this Email Address</p>
                  <TextField name="mobile" label="Mobile Number" required prefix="+91" mode="digits" maxLength={10} />
                  <p className="hint">ⓘ Separate OTP will be sent to this mobile number</p>
                </>
              )}
              {captchaField}
              {master && !trnMode && <p className="hint">ⓘ One Master TRN will be generated for all the States/UTs selected. Upon submitting Master TRN, State specific TRNs will be generated for each State/UT selected.</p>}
              <button type="button" className="btn primary w-full" onClick={proceed}>Proceed</button>
            </div>
          </FormContext>
        </div>
      )}
    </Layout>
  );
}
