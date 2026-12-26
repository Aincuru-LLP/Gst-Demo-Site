import { useState } from 'react';
import RowButtons from '../../components/RowButtons';
import { TextField } from '../../components/fields';
import { FormContext, useForm } from '../../lib/form';
import { patchApp } from '../../lib/store';
import type { Application } from '../../lib/types';
import { str } from '../../lib/validate';

export default function TradeNames({ app, enabled }: { app: Application; enabled: boolean }) {
  const form = useForm({});
  const [at, setAt] = useState(-1);
  const names = app.tradeNames;
  const off = !enabled || (at < 0 && names.length >= 9);
  const clear = () => { form.reset(); setAt(-1); };
  const add = () => {
    const name = str(form.v.name).trim();
    if (!name) return form.setErrors({ name: 'Enter Trade Name' });
    if (names.some((n, i) => i !== at && n.toLowerCase() === name.toLowerCase())) return form.setErrors({ name: 'This trade name is already added' });
    patchApp(app.trn, { tradeNames: at < 0 ? [...names, name] : names.map((n, i) => (i === at ? name : n)) });
    clear();
  };
  return (
    <div className="band p-3">
      <div className="flex flex-wrap gap-3 items-end">
        <div className="w-72"><FormContext value={form}><TextField name="name" label="Additional Trade Name" info="You can add up to nine additional trade names" placeholder="Enter Trade Name" disabled={off} /></FormContext></div>
        <button type="button" className="btn primary" aria-label="Add trade name" disabled={off} onClick={add}>＋ Add</button>
        <button type="button" className="btn" aria-label="Cancel trade name" disabled={off} onClick={clear}>✕ Cancel</button>
      </div>
      {names.length > 0 && <table className="table mt-3 max-w-xl"><thead><tr><th>Sl No</th><th>Trade Name</th><th>Actions</th></tr></thead><tbody>{names.map((n, i) => (
        <tr key={n}><td>{i + 1}</td><td>{n}</td><td><RowButtons name={n} onEdit={() => { setAt(i); form.reset({ name: n }); }} onDelete={() => { patchApp(app.trn, { tradeNames: names.filter((x) => x !== n) }); clear(); }} /></td></tr>))}</tbody></table>}
    </div>
  );
}
