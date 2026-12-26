import DemoHint from '../../components/DemoHint';
import { DateField } from '../../components/fields';
import { TAXES } from '../../lib/business';
import { useFormContext } from '../../lib/form';
import { patchApp } from '../../lib/store';
import type { Application, Challan } from '../../lib/types';
import { str } from '../../lib/validate';

export default function CasualSection({ app }: { app: Application }) {
  const { v, errors, set } = useFormContext();
  const last = app.challans.at(-1);
  const locked = !!last && last.status !== 'Failed';
  const ready = !!v.casualFrom && TAXES.every(([k]) => v[`liability${k}`]);
  const mark = (status: Challan['status']) => patchApp(app.trn, { challans: app.challans.map((c) => (c === last ? { ...c, status } : c)) });
  const cell = (key: string, label: string, aria: string) => (
    <td><input data-field={key} aria-label={aria} className={`control ${errors[key] ? 'bad' : ''}`} placeholder={`Enter ${label}`} inputMode="decimal" maxLength={15} disabled={locked && key.startsWith('liability')}
      value={str(v[key])} onChange={(e) => set(key, e.target.value.replace(/[^\d.]/g, ''))} />{errors[key] && <span className="err">{errors[key]}</span>}</td>
  );
  return (
    <>
      <fieldset><legend>Period for which registration is required<span className="req">*</span></legend>
        <div className="grid3"><DateField name="casualFrom" label="From" required disabled={locked} /><DateField name="casualTo" label="To" disabled /></div></fieldset>
      <fieldset className="band"><legend>Estimated supplies and Estimated Net Tax Liability<span className="req">*</span></legend>
        <div className="p-3"><table className="table boxed"><thead><tr><th>Type of Tax</th><th>Turnover (Rs.)</th><th>Net Tax Liability (Rs.)</th></tr></thead><tbody>
          {TAXES.map(([k, label]) => <tr key={k}><td>{label}</td>{cell(`turnover${k}`, label, `${label} Turnover`)}{cell(`liability${k}`, label, `${label} Net Tax Liability`)}</tr>)}
        </tbody></table>
        <div className="flex gap-4 items-center"><p className="note flex-1"><b>Warning!</b> As a casual taxable person, period of registration and Net Tax Liability (IGST, CGST, SGST and Cess) values are non-editable once generate the Challan.</p>
          <button type="button" className="btn primary" disabled={locked || !ready} onClick={() => patchApp(app.trn, { challans: [...app.challans, { cpin: `DEMO${String(Date.now()).slice(-10)}`, status: 'Pending' }] })}>Generate Challan</button></div>
        {app.challans.length > 0 && <table className="table boxed"><thead><tr><th>CPIN</th><th>Payment Status</th></tr></thead><tbody>{app.challans.map((c) => <tr key={c.cpin}><td>{c.cpin}</td><td>{c.status}</td></tr>)}</tbody></table>}
        {last?.status === 'Pending' && <DemoHint>no payment is made. Set the result: <button type="button" className="link" onClick={() => mark('Paid')}>Mark as paid</button> or <button type="button" className="link" onClick={() => mark('Failed')}>mark as failed</button></DemoHint>}
        </div></fieldset>
    </>
  );
}
