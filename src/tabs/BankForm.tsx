import { useState } from 'react';
import Actions from '../components/Actions';
import { FileField, SelectField, TextField } from '../components/fields';
import Heading from '../components/Heading';
import Mandatory from '../components/Mandatory';
import { branchFor } from '../data/demo';
import { ACCOUNT_TYPES } from '../data/options';
import { FormContext, showFirstError, useForm } from '../lib/form';
import type { Values } from '../lib/types';
import { Check, str } from '../lib/validate';
import IfscFinder from './IfscFinder';

interface Props { initial: Values; used: string[]; onSave: (v: Values) => void; onList: () => void; onAddNew: () => void; addNewOff: boolean }

export default function BankForm({ initial, used, onSave, onList, onAddNew, addNewOff }: Props) {
  const form = useForm(initial);
  const [finding, setFinding] = useState(false);
  const { v } = form;
  const getAddress = (ifsc = str(v.ifsc)) => {
    const hit = branchFor(ifsc);
    form.patch({ ifsc, bankName: hit?.bank ?? '', bankAddress: hit?.address ?? '' });
    if (!hit) form.setErrors({ ...form.errors, ifsc: 'Enter valid IFSC' });
  };
  const save = () => {
    const c = new Check(v).need('account', 'Account Number').match('account', /^[A-Z0-9]{6,20}$/, 'Enter valid Account Number').need('type', 'Type of Account', 'Select').need('ifsc', 'Bank IFSC');
    if (used.includes(str(v.account))) c.add('account', 'This account is already added');
    if (v.ifsc && !v.bankName) c.add('ifsc', 'Click GET ADDRESS to fetch the bank and branch details');
    if (!v.statement && !v.cheque && !v.passbook) c.add('proof', 'Please upload minimum one supporting document');
    form.setErrors(c.errors);
    if (Object.keys(c.errors).length) return showFirstError();
    onSave(v);
  };
  return (
    <FormContext value={form}>
      <Heading>Details of Bank Account(s)</Heading>
      <Mandatory />
      <Heading level={4} icon="bank">Details of Bank Account</Heading>
      <div className="grid3 band"><TextField name="account" label="Account Number" required mode="upper" maxLength={20} /><SelectField name="type" label="Type of Account" required info="Select the type that belongs to the account number" options={ACCOUNT_TYPES} /></div>
      <div className="grid3">
        <TextField name="ifsc" label="Enter Bank IFSC" required placeholder="Enter IFSC for Bank" mode="upper" maxLength={11} onValue={() => form.patch({ bankName: '', bankAddress: '' })} suffix={<button type="button" className="btn primary !h-[30px]" onClick={() => getAddress()}>Get Address</button>} />
        <div className="note !m-0"><p>Don't know your IFSC?</p><p>Click <button type="button" className="link" onClick={() => setFinding(true)}>here</button> to find your bank</p></div>
      </div>
      {v.bankName && <div className="band p-3"><h5 className="text-navy text-[14px]">Branch and Address of the Bank</h5><p data-testid="bank-address">{str(v.bankName)}, {str(v.bankAddress)}</p></div>}
      <Heading level={4} icon="upload">Document Upload</Heading>
      <fieldset className="band"><legend>Proof of Details of Bank Accounts<span className="req">*</span></legend>
        <p className="px-3"><b>Note</b>: Please upload minimum one supporting document. If you want to replace existing uploaded document, then delete the previous document using 'Delete' option and upload the new document.</p>
        <div className="grid3"><FileField name="statement" label="Bank Statement" maxKb={1024} /><FileField name="cheque" label="Cancelled cheque having name of Taxpayer" maxKb={1024} /><FileField name="passbook" label="First Page of Bank Passbook" maxKb={1024} /></div>
        {form.errors.proof && <span className="err px-3 pb-2">{form.errors.proof}</span>}</fieldset>
      <Actions back={onList} onShowList={onList} onAddNew={onAddNew} addNewOff={addNewOff} main="Save & Continue" onMain={save} />
      {finding && <IfscFinder onClose={() => setFinding(false)} onSave={(ifsc) => { setFinding(false); getAddress(ifsc); }} />}
    </FormContext>
  );
}
