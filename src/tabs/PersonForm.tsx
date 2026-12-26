import { useState } from 'react';
import Actions from '../components/Actions';
import AddressBlock from '../components/AddressBlock';
import { CheckField, DateField, FileField, RadioField, SelectField, StdPhoneField, TextField, ToggleField } from '../components/fields';
import Heading from '../components/Heading';
import LocalityWarning, { localityProblem } from '../components/LocalityWarning';
import Mandatory from '../components/Mandatory';
import { COMPANIES, LLP, SIGNATORY_PROOFS } from '../data/options';
import { FormContext, showFirstError, useForm } from '../lib/form';
import type { Errors, Values } from '../lib/types';
import { checkPerson, isOn, str, usesDesignated } from '../lib/validate';

interface Props {
  kind: 'promoter' | 'signatory'; title: string; constitution: string; master: boolean; initial: Values;
  /** Rules that need the other people in the list. */
  extra: (v: Values) => Errors;
  onSave: (v: Values) => void; back: () => void; onShowList: () => void; onAddNew: () => void; addNewOff: boolean;
}

export default function PersonForm({ kind, title, constitution, master, initial, extra, onSave, back, onShowList, onAddNew, addNewOff }: Props) {
  const form = useForm({ country: 'India', citizen: true, ...initial });
  const [warning, setWarning] = useState('');
  const { v } = form;
  const citizen = v.citizen !== false;
  const promoter = kind === 'promoter';
  const must = !master;
  const din = promoter && (COMPANIES.includes(constitution) || (constitution === LLP && isOn(v.designatedPartner)));
  const save = () => {
    const errors = { ...extra(v), ...checkPerson(v, kind, constitution, master) };
    form.setErrors(errors);
    if (Object.keys(errors).length) return showFirstError();
    const problem = master && !v.pin ? '' : localityProblem(v);
    if (problem) setWarning(problem);
    else onSave(v);
  };
  return (
    <FormContext value={form}>
      <Mandatory />
      <Heading>{title}</Heading>
      {!promoter && <div className="p-3"><CheckField name="primary" label="Primary Authorized Signatory" /></div>}
      {promoter && usesDesignated(constitution) && <div className="p-3"><CheckField name="designatedPartner" label="Designated Partner" /></div>}
      <Heading level={4} icon="person">Personal Information</Heading>
      <fieldset className="band"><legend>Name of Person</legend><div className="grid3"><TextField name="firstName" label="First Name" required /><TextField name="middleName" label="Middle Name" /><TextField name="lastName" label="Last Name" /></div></fieldset>
      <fieldset><legend>Name of Father</legend><div className="grid3"><TextField name="fatherFirstName" label="First Name" required={must} /><TextField name="fatherMiddleName" label="Middle Name" /><TextField name="fatherLastName" label="Last Name" /></div></fieldset>
      <div className="grid3 band"><DateField name="dob" label="Date of Birth" required={must} info="As per PAN" /><TextField name="mobile" label="Mobile Number" required={must} icon="mobile" prefix="+91" mode="digits" maxLength={10} info="Enter the 10 digit mobile number" /><TextField name="email" label="Email Address" required={must} icon="mail" info="Enter the e-mail address" /></div>
      <div className="grid3"><RadioField name="gender" label="Gender" required={must} options={['Male', 'Female', 'Others']} /><StdPhoneField name="tel" label="Telephone Number (with STD Code)" short="Telephone" /></div>
      <Heading level={4} icon="card">Identity Information</Heading>
      <div className="grid3 band"><TextField name="designation" label="Designation / Status" required={must} info="Enter the designation" placeholder="Enter Designation" /><TextField name="din" label="Director Identification Number" required={din && must} info="DIN issued by the Ministry of Corporate Affairs" placeholder="Enter DIN Number" mode="digits" maxLength={8} />
        <ToggleField name="citizen" label={promoter ? 'Are you a citizen of India?' : 'Are you a citizen/resident of India?'} initial /></div>
      <div className="grid3"><TextField name="pan" label="Permanent Account Number (PAN)" required={citizen} mode="upper" maxLength={10} /><TextField name="passport" label="Passport Number (In case of Foreigner)" required={!citizen} placeholder="Enter Passport Number" mode="upper" maxLength={20} /><TextField name="aadhaar" label="Aadhaar Number" info="Aadhaar is verified after submission" disabled /></div>
      <Heading level={4} icon="mail">Residential Address</Heading>
      <AddressBlock />
      <Heading level={4} icon="upload" info="Upload clear and complete documents">Document Upload</Heading>
      <div className="band p-3 space-y-4">
        {!promoter && <div className="max-w-xl space-y-2"><SelectField name="proofType" label="Proof of details of authorized signatory" required={must} options={SIGNATORY_PROOFS} /><FileField name="proofFile" label="Upload proof of details of authorized signatory" required={must} maxKb={1024} /></div>}
        <FileField name="photo" label="Upload Photograph (of person whose information has been given above)" required={must} maxKb={100} jpegOnly />
        <p className="text-[#e10600] text-[11px]">Review the uploaded document for accuracy and clarity. If needed, delete and reupload.</p>
      </div>
      {promoter && <><Heading level={4}>Other Information</Heading><div className="band p-3"><ToggleField name="alsoSignatory" label="Also Authorized Signatory" info="Select Yes to copy these details to the Authorized Signatory tab" /></div></>}
      <Actions back={back} onShowList={onShowList} onAddNew={onAddNew} addNewOff={addNewOff} main="Save & Continue" onMain={save} />
      {warning && <LocalityWarning text={warning} onNo={() => setWarning('')} onYes={() => { setWarning(''); onSave({ ...v, pan: str(v.pan) }); }} />}
    </FormContext>
  );
}
