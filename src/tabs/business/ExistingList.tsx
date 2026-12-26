import { Fragment, useState } from 'react';
import { DateField, SelectField, TextField } from '../../components/fields';
import Heading from '../../components/Heading';
import RowButtons from '../../components/RowButtons';
import { EXISTING_TYPES } from '../../data/options';
import { existingError } from '../../lib/business';
import { FormContext, useForm } from '../../lib/form';
import { patchApp } from '../../lib/store';
import type { Application } from '../../lib/types';
import { Check, str } from '../../lib/validate';

export default function ExistingList({ app, required, error }: { app: Application; required?: boolean; error?: string }) {
  const form = useForm({});
  const [at, setAt] = useState(-1);
  const rows = app.existing;
  const gstin = form.v.type === 'GSTIN';
  const clear = () => { form.reset(); setAt(-1); };
  const add = () => {
    const c = new Check(form.v).need('type', 'Type of Registration', 'Select').need('number', 'Registration Number').date('date', 'Date of Registration', { past: true });
    if (rows.some((r, i) => i !== at && r.type === form.v.type && r.number === form.v.number)) c.add('number', 'This registration is already added');
    form.setErrors(c.errors);
    if (Object.keys(c.errors).length) return;
    const row = { type: str(form.v.type), number: str(form.v.number).trim(), date: str(form.v.date) };
    patchApp(app.trn, { existing: at < 0 ? [...rows, row] : rows.map((r, i) => (i === at ? row : r)) });
    clear();
  };
  return (
    <section>
      <Heading required={required}>Indicate Existing Registrations</Heading>
      <FormContext value={form}>
        <div className="band p-3 flex flex-wrap gap-3 items-start">
          <div className="w-56"><SelectField name="type" label="Type of Registration" options={EXISTING_TYPES} /></div>
          <div className="w-52"><TextField name="number" label="Registration Number" mode="upper" maxLength={25} /></div>
          <div className="w-52"><DateField name="date" label="Date of Registration" info={gstin ? 'Please enter the Date of Approval of Registration.' : undefined} /></div>
          <div className="flex gap-1 pt-6">
            <button type="button" className="btn primary" aria-label="Add registration" onClick={add}>＋ Add</button>
            <button type="button" className="btn" aria-label="Cancel registration" onClick={clear}>✕ Cancel</button>
          </div>
        </div>
      </FormContext>
      {(gstin || rows.some((r) => r.type === 'GSTIN')) && <p className="text-[#e10600] text-[11px] my-2">Note: OTP validation may be required to be completed by the Primary Authorized Signatory for one of the GSTINs entered here, as selected by the system basis certain conditions.</p>}
      {rows.length > 0 && (
        <table className="table band"><thead><tr><th>Type of Registration</th><th>Registration No.</th><th>Date of Registration</th><th>Actions</th></tr></thead><tbody>
          {rows.map((r, i) => (
            <Fragment key={r.type + r.number}>
              <tr><td>{r.type}</td><td>{r.number}</td><td>{r.date}</td><td><RowButtons name={r.number} onEdit={() => { setAt(i); form.reset({ ...r }); }} onDelete={() => { patchApp(app.trn, { existing: rows.filter((x) => x !== r) }); clear(); }} /></td></tr>
              {existingError(r) && <tr><td colSpan={4}><span className="err">{existingError(r)}</span></td></tr>}
            </Fragment>
          ))}
        </tbody></table>
      )}
      {error && <span className="err">{error}</span>}
    </section>
  );
}
