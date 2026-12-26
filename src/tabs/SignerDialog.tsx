import { useState } from 'react';
import DemoHint from '../components/DemoHint';
import { TextField } from '../components/fields';
import Modal from '../components/Modal';
import { DSC_PIN } from '../data/demo';
import { inDays } from '../lib/dates';
import { FormContext, useForm } from '../lib/form';

/** Stands in for the desktop signing program. Nothing is really signed. */
export default function SignerDialog({ pan, onSigned, onClose }: { pan: string; onSigned: () => void; onClose: () => void }) {
  const form = useForm({});
  const [picked, setPicked] = useState(false);
  const [details, setDetails] = useState(false);
  const sign = () => (form.v.pin === DSC_PIN ? onSigned() : form.setErrors({ pin: form.v.pin ? 'Incorrect PIN' : 'Enter PIN' }));
  return (
    <Modal title="Digital Signature Signer (demo)" tone="plain" wide onClose={onClose} actions={<><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="button" className="btn" disabled={!picked} onClick={() => setDetails(!details)}>View Certificate</button><button type="button" className="btn primary" disabled={!picked} onClick={sign}>Sign</button></>}>
      <b>Select Certificate</b>
      <table className="table boxed"><thead><tr><th></th><th>Common Name</th><th>Issuer Name</th><th>Serial No</th><th>Expiry Date</th></tr></thead><tbody><tr><td><input type="radio" aria-label={`Certificate ${pan}`} checked={picked} onChange={() => setPicked(true)} /></td><td>{pan}</td><td>Demo Sub CA</td><td>000000000001</td><td>{inDays(365)}</td></tr></tbody></table>
      {details && <p>Class 3 demo certificate for {pan}. It has no legal value.</p>}
      <FormContext value={form}><div className="max-w-xs"><TextField name="pin" label="Dongle PIN" required type="password" maxLength={12} /></div></FormContext>
      <DemoHint>the PIN is <b>{DSC_PIN}</b></DemoHint>
    </Modal>
  );
}
