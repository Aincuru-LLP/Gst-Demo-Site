import { useState } from 'react';
import { FormContext, useForm } from '../lib/form';
import DemoHint from './DemoHint';
import { TextField } from './fields';
import Modal from './Modal';

interface Props { sentTo: string; label: string; expected: string; action: string; cancel: string; onDone: () => void; onClose: () => void }

export default function OtpModal({ sentTo, label, expected, action, cancel, onDone, onClose }: Props) {
  const form = useForm({});
  const [open, setOpen] = useState(true);
  const verify = () => (form.v.otp === expected ? onDone() : form.setErrors({ otp: form.v.otp ? 'OTP is invalid. Please try again.' : 'Enter OTP' }));
  return (
    <Modal title="OTP Verification" tone="plain" onClose={onClose} actions={<><button type="button" className="btn" onClick={onClose}>{cancel}</button><button type="button" className="btn primary" onClick={verify}>{action}</button></>}>
      {open && <div className="good flex justify-between gap-2"><span>{sentTo}</span><button type="button" aria-label="Hide message" onClick={() => setOpen(false)}>×</button></div>}
      <FormContext value={form}><TextField name="otp" label={label} required type="password" mode="digits" maxLength={6} placeholder="" /></FormContext>
      <DemoHint>the OTP is <b>{expected}</b></DemoHint>
    </Modal>
  );
}
