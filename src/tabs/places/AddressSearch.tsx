import { useState } from 'react';
import { TextField } from '../../components/fields';
import Modal from '../../components/Modal';
import { ECO_ADDRESSES, type EcoAddress } from '../../data/demo';
import { FormContext, useForm } from '../../lib/form';
import { Check, RE, str } from '../../lib/validate';

const text = (a: EcoAddress) => [a.building, a.road, a.landmark, a.locality, a.city, a.district, a.state, a.pin].join(', ');

export default function AddressSearch({ gstin, name, state, place, onChoose, onClose }: { gstin: string; name: string; state: string; place: string; onChoose: (a: EcoAddress) => void; onClose: () => void }) {
  const form = useForm({});
  const [rows, setRows] = useState<EcoAddress[] | null>(null);
  const [picked, setPicked] = useState<EcoAddress | null>(null);
  const search = () => {
    const c = new Check(form.v).need('keyword', 'Address Keyword').match('keyword', /^.{5,50}$/, 'Enter 5 to 50 characters').need('pin', 'PIN Code').match('pin', RE.pin, 'Enter valid PIN Code');
    form.setErrors(c.errors);
    if (Object.keys(c.errors).length) return;
    setPicked(null);
    setRows(ECO_ADDRESSES.filter((a) => a.state === state && a.pin === form.v.pin && text(a).toLowerCase().includes(str(form.v.keyword).toLowerCase())));
  };
  return (
    <Modal title="Search Address" tone="plain" wide onClose={onClose} actions={<><button type="button" className="btn primary" disabled={!picked} onClick={() => picked && onChoose(picked)}>Confirm Selected Address</button><button type="button" className="btn" onClick={onClose}>Cancel</button></>}>
      <p>ⓘ Only one address may be selected as the {place} under Rule 14B.</p>
      <p><b>e-Commerce Operator Details:</b> {gstin}, {name}</p>
      <p className="good">✔ Address Access Request Approved</p>
      <FormContext value={form}>
        <div className="flex flex-wrap gap-3 items-end"><div className="w-64"><TextField name="keyword" label="Address Keyword" required placeholder="Enter 5 to 50 characters" maxLength={50} /></div><div className="w-36"><TextField name="pin" label="PIN Code" required placeholder="Enter 6 digits" mode="digits" maxLength={6} /></div>
          <button type="button" className="btn primary" onClick={search}>Search</button><button type="button" className="btn" onClick={() => { form.reset(); setRows(null); setPicked(null); }}>Reset</button></div>
      </FormContext>
      {rows && (rows.length ? <ul className="mt-3 space-y-1">{rows.map((a, i) => <li key={i} className="flex gap-2 border-b border-[#eee] py-1"><input id={`eco-${i}`} type="radio" name="eco" checked={picked === a} onChange={() => setPicked(a)} /><label htmlFor={`eco-${i}`}>{text(a)}</label></li>)}</ul> : <p className="note">No Results Found</p>)}
      <p className="hint">ⓘ Selected address will be populated as the {place} after confirmation.</p>
    </Modal>
  );
}
