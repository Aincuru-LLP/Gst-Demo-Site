import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import DemoHint from '../components/DemoHint';
import { TextField } from '../components/fields';
import Layout from '../components/Layout';
import Mandatory from '../components/Mandatory';
import ResendOtp from '../components/ResendOtp';
import Steps from '../components/Steps';
import { OTP } from '../data/demo';
import { FormContext, useForm } from '../lib/form';
import { createApp, newMasterTrn, newTrn, notify, setDb, useDb } from '../lib/store';
import type { Application } from '../lib/types';
import { Check, str } from '../lib/validate';

export default function VerifyOtp() {
  const { pending, session } = useDb();
  const navigate = useNavigate();
  const form = useForm({});
  const [sent, setSent] = useState(false);
  const [created, setCreated] = useState<Application | null>(null);

  if (created) {
    const master = created.kind === 'master';
    const name = master ? 'Master Temporary Reference Number (Master TRN)' : 'Temporary Reference Number (TRN)';
    return (
      <Layout crumbs={[['Home', '/'], [master ? 'Multi-State Registration' : 'Registration'], ['Verify']]}>
        <div className="good" role="status">You have successfully submitted Part A of the {master ? 'Multi-State Registration' : 'registration'} process. Your {name} is <b data-testid="trn">{created.trn}</b>.</div>
        <p>Using the {master ? 'Master TRN' : 'TRN'} you can access the application from My Saved Applications and submit on GST Portal. Part B of the application form needs to be completed within 15 days, i.e. by {created.expiry}, using this {master ? 'Master TRN' : 'TRN'}.</p>
        <div className="actions"><button type="button" className="btn primary" onClick={() => navigate(`/registration/${master ? 'multi-state' : 'new'}?mode=trn`)}>Proceed</button></div>
      </Layout>
    );
  }
  // Nothing left to verify: a signed-in user belongs on the dashboard (this also runs right after the OTP is accepted).
  if (!pending) return <Navigate to={session ? '/dashboard' : '/registration/new'} replace />;
  const isNew = pending.step === 'new';
  const master = pending.kind === 'master';
  const back = `/registration/${master ? 'multi-state' : 'new'}${isNew ? '' : '?mode=trn'}`;

  const proceed = () => {
    const c = new Check(form.v);
    if (isNew) {
      c.need('mobileOtp', 'Mobile OTP').need('emailOtp', 'Email OTP');
      if (str(form.v.mobileOtp) && form.v.mobileOtp !== OTP.mobile) c.add('mobileOtp', 'Mobile OTP is invalid. Please try again.');
      if (str(form.v.emailOtp) && form.v.emailOtp !== OTP.email) c.add('emailOtp', 'Email OTP is invalid. Please try again.');
    } else {
      c.need('otp', 'Mobile / Email OTP');
      if (str(form.v.otp) && form.v.otp !== OTP.trn) c.add('otp', 'OTP is invalid. Please try again.');
    }
    form.setErrors(c.errors);
    if (Object.keys(c.errors).length) return;
    if (!isNew) {
      setDb((d) => ({ ...d, session: pending.trn, pending: null }));
      return;
    }
    const f = pending.form;
    const app = createApp({
      trn: master ? newMasterTrn() : newTrn(str(f.state)), kind: pending.kind, legalName: str(f.legalName).trim(), pan: str(f.pan),
      email: str(f.email).trim(), mobile: str(f.mobile), state: master ? '' : str(f.state), district: str(f.district), states: pending.states,
    });
    notify(app.email, `${master ? 'Master TRN' : 'TRN'} generated`, `Your reference number is ${app.trn}. Complete Part B by ${app.expiry}.`, `/registration/${master ? 'multi-state' : 'new'}?mode=trn`);
    setCreated(app);
    setDb((d) => ({ ...d, pending: null }));
  };
  const resend = () => {
    setSent(true);
    if (isNew) { notify(str(pending.form.mobile), 'Mobile OTP', `Your OTP is ${OTP.mobile}.`); notify(str(pending.form.email), 'Email OTP', `Your OTP is ${OTP.email}.`); }
    else notify(str(pending.form.email), 'Mobile / Email OTP', `Your OTP is ${OTP.trn}.`);
  };

  return (
    <Layout crumbs={[['Home', '/'], [master ? 'Multi-State Registration' : 'Registration', back], ['Verify']]}>
      <div className="max-w-lg mx-auto">
        <Steps step={2} />
        <h1 className="text-[15px] border-b border-[#ddd] pb-2">Verify OTP</h1>
        <Mandatory />
        <FormContext value={form}>
          <div className="space-y-3">
            {isNew ? (
              <>
                <TextField name="mobileOtp" label="Mobile OTP" required type="password" mode="digits" maxLength={6} placeholder="" />
                <p className="hint">ⓘ Enter OTP sent to your mobile number</p>
                <TextField name="emailOtp" label="Email OTP" required type="password" mode="digits" maxLength={6} placeholder="" />
                <p className="hint">ⓘ Enter OTP sent to your Email Address</p>
              </>
            ) : (
              <>
                <TextField name="otp" label="Mobile / Email OTP" required type="password" mode="digits" maxLength={6} placeholder="" />
                <p className="hint">ⓘ Fill OTP sent to Mobile and Email</p>
              </>
            )}
            <p className="hint">ⓘ Please check the junk/spam folder in case you do not get email.</p>
          </div>
        </FormContext>
        {sent && <div className="good" role="status">OTP has been sent again.</div>}
        <ResendOtp seconds={30} text="Need OTP to be resent? Click here" onResend={resend} />
        <DemoHint>{isNew ? <>Mobile OTP <b>{OTP.mobile}</b>, Email OTP <b>{OTP.email}</b></> : <>Mobile / Email OTP <b>{OTP.trn}</b></>}</DemoHint>
        <div className="actions">
          <button type="button" className="btn" onClick={() => navigate(back)}>Back</button>
          <button type="button" className="btn primary" onClick={proceed}>Proceed</button>
        </div>
      </div>
    </Layout>
  );
}
