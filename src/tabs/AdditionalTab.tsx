import { useState } from 'react';
import Actions from '../components/Actions';
import { TextField } from '../components/fields';
import Heading from '../components/Heading';
import RowButtons from '../components/RowButtons';
import { FormContext, useForm } from '../lib/form';
import { patchApp, saveTab } from '../lib/store';
import type { Values } from '../lib/types';
import { isOn, str } from '../lib/validate';
import type { TabProps } from '../pages/RegistrationForm';
import PlaceForm from './places/PlaceForm';

export default function AdditionalTab({ app, next, back }: TabProps) {
  const [at, setAt] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const form = useForm({ count: app.placeCount });
  const allowed = isOn(app.principal.hasAdditional);
  const list = app.places;
  const count = Number(form.v.count) || 0;
  const complete = (n: number, rows: Values[]) => n > 0 && rows.length === n;
  const open = (i: number | null) => { setSaved(false); setAt(i); window.scrollTo(0, 0); };
  const save = (v: Values) => {
    const rows = at !== null && at < list.length ? list.map((p, i) => (i === at ? v : p)) : [...list, v];
    saveTab(app, 'additional', { places: rows }, complete(count, rows));
    open(null);
    setSaved(true);
  };
  if (at !== null) {
    const taken = [{ building: str(app.principal.building), pin: str(app.principal.pin), as: 'Principal Place of Business' }, ...list.filter((_, i) => i !== at).map((p) => ({ building: str(p.building), pin: str(p.pin), as: 'Additional Place of Business' }))];
    return <PlaceForm key={at} app={app} principal={false} initial={list[at] ?? {}} taken={taken} onSave={save}
      actions={(onMain) => <Actions back={() => open(null)} onShowList={() => open(null)} main="Save & Continue" onMain={onMain} />} />;
  }
  return (
    <FormContext value={form}>
      {saved && <div className="good" role="alert">Additional Place of Business saved successfully.</div>}
      <Heading info="Every other place in the State where the business is carried out">Details of Additional Places of your Business</Heading>
      <div className="max-w-xs py-2"><TextField name="count" label="Number of additional places" required mode="digits" maxLength={4} placeholder="Enter Number" disabled={!allowed}
        onValue={(n) => patchApp(app.trn, { placeCount: n, done: { ...app.done, additional: complete(Number(n), list) } })} /></div>
      {!allowed && <p className="note">You cannot enter additional places of business as you have selected No for Have Additional Place of Business in Principal Place of Business tab.</p>}
      {allowed && !list.length && <p className="note">No records added for Additional Place of Business. Add at least one record to proceed.</p>}
      {list.length > 0 && <table className="table"><thead><tr><th>Sl No</th><th>Address</th><th>Nature of possession</th><th>Actions</th></tr></thead><tbody>{list.map((p, i) => (
        <tr key={i}><td>{i + 1}</td><td>{[p.building, p.premises, p.road, p.locality, p.city, p.district, p.pin].map(str).filter(Boolean).join(', ')}</td><td>{str(p.possession)}</td>
          <td><RowButtons name={`place ${i + 1}`} onEdit={() => open(i)} onDelete={() => { const rows = list.filter((_, n) => n !== i); patchApp(app.trn, { places: rows, done: { ...app.done, additional: complete(count, rows) } }); }} /></td></tr>))}</tbody></table>}
      {allowed && list.length > 0 && list.length !== count && <p className="note">{list.length} of {count} additional places are added.</p>}
      <Actions back={back} onAddNew={() => open(list.length)} addNewOff={!allowed || list.length >= count} main="Continue" mainOff={allowed && !complete(count, list)} onMain={next} />
    </FormContext>
  );
}
