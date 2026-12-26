import { useState } from 'react';
import Actions from '../components/Actions';
import { FileField, SelectField, TextField, ToggleField } from '../components/fields';
import Heading from '../components/Heading';
import Modal from '../components/Modal';
import PeopleTable from '../components/PeopleTable';
import { EKYC_DOCS } from '../data/options';
import { FormContext, showFirstError, useForm } from '../lib/form';
import { aadhaarPeople, type Person } from '../lib/people';
import { saveTab } from '../lib/store';
import { str } from '../lib/validate';
import type { TabProps } from '../pages/RegistrationForm';

export default function AadhaarTab({ app, next, back }: TabProps) {
  const form = useForm({ opted: true, people: [], ...app.aadhaar });
  const [dialog, setDialog] = useState<'' | 'yes' | 'no'>('');
  const [error, setError] = useState('');
  const { v } = form;
  const yes = v.opted !== false;
  const people = aadhaarPeople(app);
  const picked = Array.isArray(v.people) ? v.people : [];
  const chosen = (p: Person) => p.primary || picked.includes(p.key);
  const fail = (text: string) => { setError(text); showFirstError(); };

  const save = () => {
    setError('');
    const list = people.filter(chosen);
    if (!people.some((p) => p.primary)) return fail('Add the Primary Authorized Signatory in the Authorized Signatory tab to proceed.');
    if (!list.some((p) => p.promoter)) return fail('Kindly select one Promotor/Partner.');
    if (!yes) {
      const errors: Record<string, string> = {};
      for (const p of list) {
        const id = str(v[`enrol_${p.key}`]);
        if (id && !/^\d{14}$/.test(id)) errors[`enrol_${p.key}`] = 'Enter valid 14 digit Aadhaar Enrolment ID';
        if (v[`file_${p.key}`] && !v[`doc_${p.key}`]) errors[`doc_${p.key}`] = 'Select Type of E-KYC Document';
      }
      form.setErrors(errors);
      if (Object.keys(errors).length) return showFirstError();
      const ids = list.map((p) => str(v[`enrol_${p.key}`])).filter(Boolean);
      if (new Set(ids).size < ids.length) return fail("Please enter valid Enrolment ID (Primary Authorized Signatory and Promoter/Partner can't provide same Enrolment ID).");
      return finish();
    }
    setDialog('yes');
  };
  const finish = () => { saveTab(app, 'aadhaar', { aadhaar: v }); next(); };
  const red = 'text-[#e10600]';
  return (
    <FormContext value={form}>
      <Heading>Aadhaar Authentication</Heading>
      <div className="band p-3"><ToggleField name="opted" label="Do you want to opt for Aadhaar Authentication of details of Promoter/Partner, Primary Authorized Signatory added by you?" required initial onValue={(on) => { setError(''); if (!on) setDialog('no'); }} /></div>
      {yes ? <ol className="list-decimal pl-10 py-3"><li>Authentication request shall be shared on mobile number, email upon submission of application of Promotor/Partner, and Primary Authorized Signatory which are selected.</li><li>ARN would be generated once Aadhaar Authentication exercise is completed for all applicable persons whose name are selected in this table.</li><li>Kindly select one person from Promotor/Partner for Aadhaar Authentication.</li></ol>
        : <ol className={`list-decimal pl-10 py-3 ${red}`}><li>If you wish you can upload E-KYC documents for Primary Authorized Signatory and one Promoter/Partner to proceed further.</li><li>You would be required to visit the designated GSK for Photo Capturing and Document Verification. ARN would be generated once both the processes are completed for all applicable persons whose names are selected in this table.</li><li>Kindly select one person from Promoter/Partner for Photo Capturing and Document Verification.</li></ol>}
      {people.length ? <PeopleTable people={people}
        select={(p) => <input type="checkbox" aria-label={`Select ${p.name}`} checked={chosen(p)} disabled={p.primary} onChange={(e) => { setError(''); form.set('people', e.target.checked ? [...picked, p.key] : picked.filter((k) => k !== p.key)); }} />}
        extra={yes ? [{ head: 'Email Address', cell: (p) => p.email }, { head: 'Mobile Number', cell: (p) => p.mobile }, { head: 'Status', cell: (p) => (chosen(p) ? 'Authentication Required' : 'NA') }] : [
          { head: 'Aadhaar Enrolment ID', cell: (p) => (chosen(p) ? <TextField name={`enrol_${p.key}`} label="Enrolment ID" mode="digits" maxLength={14} placeholder="Enter Aadhaar Enrolment ID" /> : 'NA') },
          { head: 'Document Upload', cell: (p) => (chosen(p) ? <div className="space-y-2"><SelectField name={`doc_${p.key}`} label="Type of E-KYC Document" options={EKYC_DOCS} /><FileField name={`file_${p.key}`} label="E-KYC Document" maxKb={2048} /></div> : 'NA') }]} />
        : <p className="note">Add details in the Promoter / Partners and Authorized Signatory tabs first.</p>}
      <p className={`p-3 ${yes ? '' : red}`}>Note: Please make sure that Email ID and Mobile Number of Promoter/Partners, Primary Authorized Signatory provided by you are correct. {yes ? 'The Aadhaar validation link/intimation for Biometric shall be forwarded on the Email ID/Mobile Number provided by you.' : 'The intimation for Photo Capturing and Document Verification will be sent on the Email ID/Mobile Number provided by you.'}</p>
      {error && <div className="bad-box" role="alert">{error}</div>}
      <Actions back={back} main="Save & Continue" onMain={save} />
      {dialog === 'no' && <Modal title="Warning" onClose={() => setDialog('')} actions={<button type="button" className="btn primary" onClick={() => setDialog('')}>OK</button>}><p>You have opted 'No'. Kindly note that you will be required to visit GST Suvidha Kendra for Photo Capturing and Document Verification.</p><p><b>Please Note:</b> ARN will not be generated if you have not visited the GSK within expiry date (15 days from date of submission of Part B of Form REG 01) or if you have visited GSK but Photo is not captured and/or documents which are required to be shown at GSK are not successfully verified.</p></Modal>}
      {dialog === 'yes' && <Modal title="Warning" actions={<button type="button" className="btn primary" onClick={finish}>OK</button>}><p>You have opted ‘Yes’. Kindly make sure that Aadhaar Authentication is completed through the link provided on Mobile/Email of Promoter/Partners, Primary Authorized Signatory or through visiting GST Suvidha Kendra as applicable, so that registration process may be completed.</p><p><b>Please note the following:</b></p><ol className="list-[lower-alpha] pl-5"><li><b>Registration under Rule 14A:</b> ARN will not be generated if OTP based Aadhaar Authentication is failed or not completed within expiry date (15 days from date of submission of Part B of Form REG 01). You are required to do OTP based Aadhaar Authentication only (Biometric Authentication/Document Verification is not applicable).</li><li><b>Other than above:</b> ARN will not be generated if you have not visited the GSK within expiry date (15 days from date of submission of Part B of Form REG 01) or if you have visited GSK but Biometric Authentication/Document Verification is failed or not completed.</li></ol></Modal>}
    </FormContext>
  );
}
