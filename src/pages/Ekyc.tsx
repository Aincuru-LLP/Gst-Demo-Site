import { useState } from 'react';
import { useParams } from 'react-router-dom';
import DemoHint from '../components/DemoHint';
import { CheckField, RadioField, TextField } from '../components/fields';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import ResendOtp from '../components/ResendOtp';
import { OTP } from '../data/demo';
import { now } from '../lib/dates';
import { FormContext, useForm } from '../lib/form';
import { selectedPeople } from '../lib/people';
import { findApp, patchApp, useDb } from '../lib/store';
import { finishWithArn } from '../lib/submit';
import { str } from '../lib/validate';

const CONSENT = 'Consent for Authentication: I, the holder of Aadhaar Number to be mentioned below, hereby give my consent to Goods and Services Tax Network (GSTN) to obtain my Aadhaar Number and Name for authentication with UIDAI. (Demo text: no number is sent anywhere.)';
const CONSENT_HI = 'प्रमाणीकरण के लिए सहमति : मैं, निम्नलिखित आधार का धारक, गुड्स एवं सर्विसेस टैक्स नेटवर्क को मेरा आधार नंबर तथा नाम यू. आई. डी. ए. आई. से प्राप्त करने एवं सत्यापित करने की अनुमति देता हूँ।';

export default function Ekyc() {
  const { trn = '', person = '' } = useParams();
  useDb();
  const app = findApp(trn);
  const who = app && selectedPeople(app).find((p) => p.key === person);
  const form = useForm({ mode: 'VID' });
  const [stage, setStage] = useState<'start' | 'otp' | 'ok' | 'mismatch' | 'done'>('start');
  const [mask, setMask] = useState('');
  if (!app || !who || app.status === 'Draft') return <Layout><div className="bad-box" role="alert">This authentication link is not valid.</div></Layout>;
  if (app.ekyc[person] && stage === 'start') return <Layout><div className="bad-box" role="alert">This authentication link has already been used. The same link cannot be accessed again.</div></Layout>;

  const vid = form.v.mode === 'VID';
  const label = vid ? 'VID' : 'Aadhaar Number';
  const length = vid ? 16 : 12;
  const number = str(form.v.number);
  const pas = selectedPeople(app).find((p) => p.primary);
  const validate = () => {
    if (!form.v.consent && !form.v.consentHi) return form.setErrors({ consent: 'Select the consent for authentication' });
    if (number.length !== length) return form.setErrors({ number: `Enter valid ${length} digit ${label}` });
    setMask(`XXXX XXXX ${number.slice(-4)}`);
    setStage('otp');
  };
  const checkOtp = () => {
    if (form.v.otp !== OTP.aadhaar) return form.setErrors({ otp: 'OTP is invalid. Please try again.' });
    setStage(number.endsWith('0000') ? 'mismatch' : 'ok');
    form.set('number', ''); // the typed number is not kept
  };
  const confirm = () => {
    const ekyc = { ...app.ekyc, [person]: now() };
    patchApp(trn, { ekyc });
    if (selectedPeople(app).every((p) => ekyc[p.key])) finishWithArn(trn);
    setStage('done');
  };
  const rows: [string, string][] = [['GSTIN / TRN', trn], ['Legal Name of the Business', app.legalName], ['Name of the Primary Authorized Signatory', pas?.name ?? ''], ['Your Name given in the Registration Application', who.name]];
  return (
    <Layout>
      <h1 className="text-center text-[15px] text-navy border-b border-[#ccc] pb-2 mb-3">DO YOUR E-KYC</h1>
      <table className="table boxed max-w-xl mx-auto"><tbody>{rows.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
      {stage !== 'done' ? (
        <FormContext value={form}>
          <div className="space-y-3 mt-4">
            <CheckField name="consent" label={CONSENT} disabled={stage !== 'start'} /><CheckField name="consentHi" label={CONSENT_HI} disabled={stage !== 'start'} />
            <RadioField name="mode" label="Authenticate with" options={['VID', 'Aadhaar Number']} disabled={stage !== 'start'} onValue={() => form.set('number', '')} />
            <div className="note">The OTP for the Aadhaar-Based Authentication will be received on the Mobile No. linked with the Aadhaar No. of the individual being entered.</div>
            <div className="flex flex-wrap gap-3 items-end"><div className="w-64"><TextField name="number" label={`Enter ${label}`} required type="password" mode="digits" maxLength={length} placeholder={`Enter ${label}`} disabled={stage !== 'start'} /></div>
              <button type="button" className="btn primary" disabled={stage !== 'start'} onClick={validate}>Validate {label}</button></div>
            <DemoHint>type any {length} digits, never a real number. A number that ends with 0000 shows the name mismatch. The OTP is <b>{OTP.aadhaar}</b>.</DemoHint>
            {stage !== 'start' && (
              <>
                <div className="good" role="status">OTP Sent Successfully!! Kindly enter the OTP received from UIDAI to complete Aadhaar Authentication.</div>
                <ResendOtp seconds={45} text="Resend OTP" onResend={() => undefined} />
                <div className="flex flex-wrap gap-3 items-end"><div className="w-64"><TextField name="otp" label="Enter OTP" required type="password" mode="digits" maxLength={6} placeholder="Enter OTP" /></div>
                  <button type="button" className="btn primary" disabled={str(form.v.otp).length !== 6} onClick={checkOtp}>Validate OTP</button></div>
                <p className="hint">ⓘ Only numeric values are allowed. Kindly enter six digits to enable “Validate OTP” button.</p>
              </>
            )}
          </div>
        </FormContext>
      ) : (
        <>
          <div className="good text-center" role="status">Aadhaar Authentication Successful</div>
          <h2 className="text-center text-navy my-3">Details of Aadhaar Holder</h2>
          <table className="table max-w-2xl mx-auto"><tbody>
            {[['Name', who.name, 'Email Address', 'NA'], ['Aadhaar Number', mask, 'Address', [who.values.building, who.values.road, who.values.city, who.values.district, who.values.state, who.values.pin].map(str).filter(Boolean).join(', ')],
              ['F/M/G', [who.values.fatherFirstName, who.values.fatherLastName].map(str).filter(Boolean).join(' '), 'Gender', str(who.values.gender)], ['Mobile Number', `*******${who.mobile.slice(-4)}`, 'Date of Birth', str(who.values.dob)],
              ['Foreign National', who.citizen ? 'No' : 'Yes', 'Date of Expiry', 'NA']].map(([a, b, c, d]) => <tr key={a}><td>{a}:</td><td>{b}</td><td>{c}:</td><td>{d}</td></tr>)}
          </tbody></table>
        </>
      )}
      {stage === 'ok' && <Modal title="SUCCESS" tone="success" actions={<button type="button" className="btn primary" onClick={confirm}>OK</button>}><p>Aadhaar has been successfully verified for e-KYC authentication</p></Modal>}
      {stage === 'mismatch' && <Modal title="Error" tone="error" actions={<button type="button" className="btn" onClick={() => { form.reset({ mode: 'VID' }); setStage('start'); }}>Close</button>}><p>The name provided by you in the application for registration under GST could not be validated with UIDAI. Hence, Approval of your registration application may include Site verification of the Business Premises by the Tax Office and/ or request to submit additional documents. You will receive further communication from the Tax Office.</p></Modal>}
    </Layout>
  );
}
