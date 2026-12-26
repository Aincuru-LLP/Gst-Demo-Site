import { useState } from 'react';
import Actions from '../components/Actions';
import { TextField } from '../components/fields';
import Heading from '../components/Heading';
import RowButtons from '../components/RowButtons';
import { FormContext, useForm } from '../lib/form';
import { patchApp, saveTab } from '../lib/store';
import type { Values } from '../lib/types';
import { str } from '../lib/validate';
import type { TabProps } from '../pages/RegistrationForm';
import BankForm from './BankForm';

export default function BankTab({ app, next, back }: TabProps) {
  const [at, setAt] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const form = useForm({ count: app.bankCount });
  const list = app.banks;
  const count = Number(form.v.count) || 0;
  const open = (i: number | null) => { setSaved(false); setAt(i); window.scrollTo(0, 0); };
  const save = (v: Values) => {
    const rows = at !== null && at < list.length ? list.map((b, i) => (i === at ? v : b)) : [...list, v];
    saveTab(app, 'bank', { banks: rows }, rows.length === count);
    open(null);
    setSaved(true);
  };
  if (at !== null) return <BankForm key={at} initial={list[at] ?? {}} used={list.filter((_, i) => i !== at).map((b) => str(b.account))} onSave={save} onList={() => open(null)} onAddNew={() => open(list.length)} addNewOff={at >= list.length || list.length >= count} />;
  return (
    <FormContext value={form}>
      {saved && <div className="good" role="alert">Bank account details saved successfully.</div>}
      <Heading>Details of Bank Account(s)</Heading>
      <div className="max-w-sm py-2"><TextField name="count" label="Total Number of Bank Accounts maintained by the applicant for conducting business" mode="digits" maxLength={2} placeholder="Enter Number"
        onValue={(n) => { if (Number(n) > 10) form.setErrors({ count: 'Up to 10 bank accounts can be added' }); else patchApp(app.trn, { bankCount: n, done: { ...app.done, bank: list.length > 0 && list.length === Number(n) } }); }} /></div>
      {list.length > 0 && <table className="table"><thead><tr>{['S.No.', 'Type of Account', 'Account Number', 'Bank Name', 'Bank Address', 'Actions'].map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{list.map((b, i) => (
        <tr key={str(b.account)}><td>{i + 1}</td><td>{str(b.type)}</td><td>{str(b.account)}</td><td>{str(b.bankName)}</td><td>{str(b.bankAddress)}</td>
          <td><RowButtons name={`account ${i + 1}`} onEdit={() => open(i)} onDelete={() => { const rows = list.filter((_, n) => n !== i); patchApp(app.trn, { banks: rows, done: { ...app.done, bank: rows.length > 0 && rows.length === count } }); }} /></td></tr>))}</tbody></table>}
      <ol className="note list-decimal !pl-8"><li>Furnishing bank account details at the time of registration is optional.</li><li>If bank account details are not available at this stage, the same shall be furnished within 30 days from the date of grant of registration or before filing FORM GSTR 1 or IFF, if applicable, whichever is earlier.</li><li>Up to 10 bank accounts maintained by the applicant for conducting business may be reported.</li><li>The bank account furnished should be linked with the PAN of the applicant.</li></ol>
      <Actions back={back} onAddNew={() => open(list.length)} addNewOff={count > 10 || list.length >= count} main="Continue" mainOff={list.length !== count} onMain={next} />
    </FormContext>
  );
}
