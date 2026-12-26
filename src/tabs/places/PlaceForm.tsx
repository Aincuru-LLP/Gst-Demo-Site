import { useState, type ReactNode } from 'react';
import AddressBlock, { ADDRESS_KEYS } from '../../components/AddressBlock';
import { CheckList, FileField, SelectField, StdPhoneField, TextField } from '../../components/fields';
import Heading from '../../components/Heading';
import LocalityWarning, { localityProblem } from '../../components/LocalityWarning';
import Mandatory from '../../components/Mandatory';
import { ACTIVITIES, ACTIVITY_14B, NOT_FOR_COMPOSITION, POSSESSION_14B, POSSESSIONS, premisesProofs } from '../../data/options';
import { FormContext, showFirstError, useForm } from '../../lib/form';
import type { Application, Values } from '../../lib/types';
import { Check, checkAddress, isOn, str } from '../../lib/validate';
import JurisdictionSection, { addressReady, fetchUnit, GUJARAT } from './JurisdictionSection';
import OperatorAccess from './OperatorAccess';

interface Props {
  app: Application; principal: boolean; initial: Values; taken: { building: string; pin: string; as: string }[];
  onSave: (v: Values) => void; footer?: ReactNode; actions: (save: () => void) => ReactNode;
}

/** The principal and every additional place of business use this form. */
export default function PlaceForm({ app, principal, initial, taken, onSave, footer, actions }: Props) {
  const rule14b = app.business.rule14b === 'Yes';
  const form = useForm({ officeEmail: app.email, officeMobile: app.mobile, ...initial, ...(rule14b ? { possession: POSSESSION_14B, activities: [ACTIVITY_14B] } : {}) });
  const [warning, setWarning] = useState('');
  const { v } = form;
  const place = principal ? 'Principal Place of Business' : 'Additional Place of Business';
  const possession = str(v.possession);
  const sez = isOn(app.business.sezUnit) || isOn(app.business.sezDev);
  const others = Array.isArray(v.activities) && v.activities.includes('Others');
  const save = () => {
    const c = new Check(v);
    checkAddress(v, c, app.state);
    if (principal) c.need('unit', 'Sector / Circle / Ward /Charge / Unit', 'Select').need('commissionerate', 'Commissionerate', 'Select').need('division', 'Division', 'Select').need('range', 'Range', 'Select');
    c.mobileAndEmail('officeMobile', 'officeEmail').need('possession', 'Nature of possession of premises', 'Select');
    if (!rule14b) c.need('proofType', `Proof of ${place}`, 'Select').need('proofFile', `Proof of ${place}`, 'Upload');
    if (sez) c.need('sezProof', 'Proof of SEZ Unit/SEZ Developer approval for the premises', 'Upload');
    c.need('activities', 'at least one Nature of Business Activity', 'Select');
    if (others) c.need('activityOther', 'Others (Please Specify)');
    if (rule14b && !v.building) c.add('ecoAddress', `Select the address of the ${place}`);
    form.setErrors(c.errors);
    if (Object.keys(c.errors).length) return showFirstError();
    const problem = rule14b ? '' : localityProblem(v);
    if (problem) setWarning(problem);
    else onSave(v);
  };
  const clearAddress = () => form.patch(Object.fromEntries(ADDRESS_KEYS.map((k) => [k, ''])));
  return (
    <FormContext value={form}>
      <Mandatory />
      <Heading info="Address where the business is carried out">Details of {place}</Heading>
      <Heading level={4} icon="mail">Address</Heading>
      <AddressBlock fixedState={app.state} locked={rule14b ? (v.building ? 'Marker pointing the selected e-Commerce operator address' : 'Map is locked for Rule 14B warehouse address selection.') : undefined}
        between={rule14b && <OperatorAccess state={app.state} place={place} taken={taken} clearAddress={clearAddress} />}
        extraButtons={principal && app.state === GUJARAT && <button type="button" className="btn primary" disabled={!addressReady(v) || !!v.unitMode} onClick={() => form.patch(fetchUnit(v))}>Get State Jurisdiction</button>} />
      {principal && <JurisdictionSection state={app.state} />}
      <Heading level={4} icon="card">Contact Information</Heading>
      <div className="grid3 band"><TextField name="officeEmail" label="Office Email Address" required icon="mail" info="Enter the office e-mail address" /><StdPhoneField name="officeTel" label="Office Telephone Number (with STD Code)" short="Office Telephone" /><TextField name="officeMobile" label="Mobile Number" required icon="mobile" prefix="+91" mode="digits" maxLength={10} info="Enter the office mobile number" /></div>
      <div className="grid3"><StdPhoneField name="officeFax" label="Office FAX Number (with STD Code)" short="Office FAX" /></div>
      <Heading level={4} icon="building" info="Select how the premises are held">Nature of possession of premises</Heading>
      {rule14b ? <div className="band p-3 max-w-md"><TextField name="possession" label="Please Select Category" required disabled /></div> : (
        <div className="band grid md:grid-cols-2 gap-6 p-3">
          <SelectField name="possession" label="Nature of possession of premises" required options={POSSESSIONS} onValue={(p) => { if (!premisesProofs(p).includes(str(v.proofType))) form.set('proofType', ''); }} />
          <div className="space-y-2"><SelectField name="proofType" label={`Proof of ${place}`} required options={possession ? premisesProofs(possession) : []} /><FileField name="proofFile" label={`Upload Proof of ${place}`} required maxKb={1024} /><p className="text-[#e10600] text-[11px]">Review the uploaded document for accuracy and clarity. If needed, delete and reupload.</p></div>
        </div>
      )}
      {sez && <div className="p-3"><FileField name="sezProof" label="Proof of SEZ Unit/SEZ Developer approval for the premises" required maxKb={1024} /></div>}
      <Heading level={4} icon="truck" required info="Select every activity carried out here">Nature of Business Activity being carried out at above mentioned premises</Heading>
      <div className="band"><CheckList name="activities" options={rule14b ? [...ACTIVITIES, ACTIVITY_14B] : ACTIVITIES} off={rule14b ? [...ACTIVITIES, ACTIVITY_14B] : isOn(app.business.composition) ? NOT_FOR_COMPOSITION : []} />
        {others && <div className="p-3 max-w-sm"><TextField name="activityOther" label="Others (Please Specify)" required placeholder="Enter details" /></div>}</div>
      {footer}
      {actions(save)}
      {warning && <LocalityWarning text={warning} onNo={() => setWarning('')} onYes={() => { setWarning(''); onSave(v); }} />}
    </FormContext>
  );
}
