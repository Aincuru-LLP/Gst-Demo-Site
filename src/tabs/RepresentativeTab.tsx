import Actions from '../components/Actions';
import DemoHint from '../components/DemoHint';
import { RadioField, SelectField, StdPhoneField, TextField, ToggleField } from '../components/fields';
import Heading from '../components/Heading';
import Mandatory from '../components/Mandatory';
import { PRACTITIONERS } from '../data/demo';
import { REP_DESIGNATIONS } from '../data/options';
import { FormContext, showFirstError, useForm } from '../lib/form';
import { saveTab } from '../lib/store';
import { Check, isOn, RE, str } from '../lib/validate';
import type { TabProps } from '../pages/RegistrationForm';

const BLANK = { firstName: '', middleName: '', lastName: '', designation: '', mobile: '', email: '', pan: '', telStd: '', telNumber: '', faxStd: '', faxNumber: '' };

export default function RepresentativeTab({ app, next, back }: TabProps) {
  const form = useForm({ type: 'GST Practitioner', ...app.representative });
  const { v } = form;
  const on = isOn(v.exists);
  const practitioner = v.type === 'GST Practitioner';
  const search = () => {
    const hit = PRACTITIONERS[str(v.enrolment)];
    form.patch({ ...BLANK, ...hit, foundFor: hit ? str(v.enrolment) : '' });
    if (!hit) form.setErrors({ enrolment: 'Enter valid Enrolment ID' });
  };
  const save = () => {
    const c = new Check(v);
    if (on && practitioner) {
      c.need('enrolment', 'Enrolment ID');
      if (v.enrolment && v.foundFor !== v.enrolment) c.add('enrolment', 'Click SEARCH to get the details of this Enrolment ID');
    } else if (on) c.need('firstName', 'First Name').need('designation', 'Designation / Status', 'Select').mobileAndEmail().need('pan', 'Permanent Account Number (PAN)').match('pan', RE.pan, 'Enter valid PAN');
    form.setErrors(c.errors);
    if (Object.keys(c.errors).length) return showFirstError();
    saveTab(app, 'representative', { representative: on ? v : { exists: false } }, on);
    next();
  };
  const off = practitioner;
  return (
    <FormContext value={form}>
      <Heading>Details of Authorized Representative</Heading>
      <Mandatory />
      <div className="band p-3"><ToggleField name="exists" label="Do you have any Authorized Representative?" info="Select Yes if you have an authorized representative" /></div>
      {on && (
        <>
          <div className="grid3">
            <RadioField name="type" label="Type of Authorized Representative" options={['GST Practitioner', 'Other']} onValue={() => form.patch({ ...BLANK, enrolment: '', foundFor: '' })} />
            {practitioner && <TextField name="enrolment" label="Enrolment ID" required mode="upper" maxLength={15} suffix={<button type="button" className="btn primary !h-[30px]" onClick={search}>Search</button>} />}
          </div>
          {practitioner && <DemoHint>Enrolment IDs {Object.keys(PRACTITIONERS).join(' and ')}</DemoHint>}
          <fieldset className="band"><legend>Name of Person</legend><div className="grid3"><TextField name="firstName" label="First Name" required={!off} disabled={off} /><TextField name="middleName" label="Middle Name" disabled={off} /><TextField name="lastName" label="Last Name" disabled={off} /></div></fieldset>
          <div className="grid3"><SelectField name="designation" label="Designation / Status" required={!off} options={REP_DESIGNATIONS} disabled={off} /><TextField name="mobile" label="Mobile Number" icon="mobile" prefix="+91" mode="digits" maxLength={10} required={!off} disabled={off} /><TextField name="email" label="Email Address" icon="mail" required={!off} disabled={off} /></div>
          <div className="grid3 band"><TextField name="pan" label="Permanent Account Number (PAN)" required mode="upper" maxLength={10} disabled={off} /><TextField name="aadhaar" label="Aadhaar Number" disabled /></div>
          <div className="grid3"><StdPhoneField name="tel" label="Telephone Number (with STD Code)" short="Telephone" disabled={off} /><StdPhoneField name="fax" label="FAX Number (with STD Code)" short="Fax" disabled={off} /></div>
        </>
      )}
      <Actions back={back} main="Save & Continue" onMain={save} />
    </FormContext>
  );
}
