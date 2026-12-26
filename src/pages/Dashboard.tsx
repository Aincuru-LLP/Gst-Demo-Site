import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DemoHint from '../components/DemoHint';
import Icon from '../components/Icon';
import Layout from '../components/Layout';
import Modal from '../components/Modal';
import OtpModal from '../components/OtpModal';
import { AUTOFILL, OTP } from '../data/demo';
import { finishWithArn } from '../lib/submit';
import { patchApp, useApp } from '../lib/store';

export default function Dashboard() {
  const app = useApp();
  const navigate = useNavigate();
  const [ask, setAsk] = useState<'' | 'consent' | 'otp'>('');
  const draft = app.status === 'Draft';
  const master = app.kind === 'master';
  const samePerson = app.email.toLowerCase() === AUTOFILL.promoter.email && app.mobile === AUTOFILL.promoter.mobile;
  const canFill = app.pan === AUTOFILL.promoter.pan && !app.asked && !app.fromMaster && (!master || samePerson);

  const openForm = () => navigate('/registration/form/business');
  const edit = () => (canFill ? setAsk('consent') : openForm());
  const decline = () => { patchApp(app.trn, { asked: true }); openForm(); };
  const fill = () => {
    patchApp(app.trn, {
      asked: true, business: { ...app.business, ...AUTOFILL.business }, promoters: [{ ...AUTOFILL.promoter }],
      notice: `OTP has been verified successfully, and few details have been auto-populated in Business Details & Promoter/Partners tab based on GSTIN ${AUTOFILL.gstin}. Please review and verify all details carefully before submission. You may modify the details, if necessary, before proceeding further.`,
    });
    openForm();
  };
  return (
    <Layout crumbs={[['Dashboard']]}>
      <h1 className="text-[15px] mb-2">My Saved Applications</h1>
      <div className="overflow-x-auto">
        <table className="table boxed text-center"><thead><tr>{['Creation Date', 'Form No.', 'Form Description', 'Expiry Date', 'Status', 'Action'].map((h) => <th key={h} className="text-center">{h}</th>)}</tr></thead>
          <tbody><tr>
            <td>{app.created}</td><td>{master ? '-' : 'GST REG-01'}</td><td>Application for {master ? 'Multi-State' : 'New'} Registration</td><td>{app.expiry}</td>
            <td data-testid="status">{app.status}{app.status === 'Pending for Aadhaar e-KYC Authentication' && <div><Link to="/registration/aadhaar-status">Aadhaar Authentication Status</Link></div>}</td>
            <td><button type="button" className="btn primary small" aria-label="Edit" disabled={!draft} onClick={edit}><Icon name="edit" size={13} /></button></td>
          </tr></tbody></table>
      </div>
      <h2 className="text-[14px] mt-6 mb-2">Track Application Status</h2>
      {draft || master ? <p>You do not have any submitted applications</p> : <p>Application {app.trn}: {app.status}.{app.arn && <> ARN <b data-testid="arn">{app.arn}</b>.</>}</p>}
      {app.status === 'Pending for Validation' && (
        <DemoHint>on the real portal an officer completes photo capture and document verification at a GST Suvidha Kendra. <button type="button" className="link" onClick={() => finishWithArn(app.trn)}>Mark the visit as completed</button></DemoHint>
      )}
      {ask === 'consent' && (
        <Modal title="Information" tone="info" onClose={() => setAsk('')} actions={<><button type="button" className="btn" onClick={decline}>No</button><button type="button" className="btn primary" onClick={() => setAsk('otp')}>Yes</button></>}>
          <p>Do you wish to auto-populate some of the fields for this application in Business Details and Promoter/Partners tab from GSTIN <b>{AUTOFILL.gstin}</b> ?</p>
          <p>ⓘ <b>Note:</b> An OTP will be sent to Primary Authorized Signatory of above GSTIN which will be verified for auto-populating the fields.</p>
        </Modal>
      )}
      {ask === 'otp' && <OtpModal label="Mobile/Email OTP" expected={OTP.autofill} action="Verify" cancel="Cancel" onClose={() => setAsk('')} onDone={fill}
        sentTo={`Success: One Time Password (OTP) has been sent to Primary Authorized Signatory of GSTIN ${AUTOFILL.gstin} on their registered Email Address (${AUTOFILL.emailMask}) and Mobile Number (${AUTOFILL.mobileMask}).`} />}
    </Layout>
  );
}
