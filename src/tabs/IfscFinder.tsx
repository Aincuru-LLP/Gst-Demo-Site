import { useState } from 'react';
import { SelectField } from '../components/fields';
import Modal from '../components/Modal';
import { BRANCHES, type Branch } from '../data/demo';
import { FormContext, useForm } from '../lib/form';

const STEPS = [['bank', 'Bank'], ['state', 'State'], ['district', 'District'], ['city', 'City']] as const;

export default function IfscFinder({ onSave, onClose }: { onSave: (ifsc: string) => void; onClose: () => void }) {
  const form = useForm({});
  const [picked, setPicked] = useState('');
  // Each list only offers what is left after the choices before it.
  const left = (upTo: number): Branch[] => BRANCHES.filter((b) => STEPS.slice(0, upTo).every(([k]) => b[k] === form.v[k]));
  const found = left(STEPS.length);
  return (
    <Modal title="Find your IFSC" tone="plain" wide onClose={onClose} actions={<><button type="button" className="btn" onClick={onClose}>Cancel</button><button type="button" className="btn primary" disabled={!picked} onClick={() => onSave(picked)}>Save</button></>}>
      <FormContext value={form}><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{STEPS.map(([k, label], i) => <SelectField key={k} name={k} label={label} options={[...new Set(left(i).map((b) => b[k]))]} onValue={() => { setPicked(''); form.patch(Object.fromEntries(STEPS.slice(i + 1).map(([x]) => [x, '']))); }} />)}</div></FormContext>
      {found.length > 0 && <div className="mt-3"><b>Branch</b>{found.map((b) => <div key={b.ifsc} className="flex gap-2 mt-2"><input id={b.ifsc} type="radio" name="branch" checked={picked === b.ifsc} onChange={() => setPicked(b.ifsc)} /><label htmlFor={b.ifsc}>{b.ifsc}-{b.branch}</label></div>)}</div>}
    </Modal>
  );
}
