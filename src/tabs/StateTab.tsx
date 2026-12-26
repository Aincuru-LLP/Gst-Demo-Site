import { useState } from 'react';
import Actions from '../components/Actions';
import { SelectField, TextField } from '../components/fields';
import Heading from '../components/Heading';
import Modal from '../components/Modal';
import { BEST, BOARDS, CA_MANDATORY } from '../data/options';
import { FormContext, showFirstError, useForm } from '../lib/form';
import { saveTab } from '../lib/store';
import { Check, str } from '../lib/validate';
import type { TabProps } from '../pages/RegistrationForm';

export default function StateTab({ app, next, back }: TabProps) {
  const possession = str(app.principal.possession);
  const form = useForm({ ...app.stateInfo, possession: possession === 'Own' ? 'Owned' : possession });
  const [best, setBest] = useState(false);
  const must = CA_MANDATORY.includes(app.state);
  const save = () => {
    const c = new Check(form.v);
    if (must) c.need('board', 'Name of the Electricity Board or Unit', 'Select').need('ca', 'CA Number/Electricity Consumer Number');
    c.match('ca', /^[A-Za-z0-9/-]{3,20}$/, 'Enter valid CA Number/Electricity Consumer Number');
    form.setErrors(c.errors);
    if (Object.keys(c.errors).length) return showFirstError();
    saveTab(app, 'state', { stateInfo: form.v });
    next();
  };
  return (
    <FormContext value={form}>
      <Heading info="Details asked for by the State">State Specific Information</Heading>
      <div className="grid md:grid-cols-2 gap-x-8 gap-y-4 p-3">
        <TextField name="possession" label="Nature of possession- Principal Place of Business" placeholder="" disabled />
        <SelectField name="board" label="Name of the Electricity Board or Unit" required={must} options={BOARDS[app.state] ?? [`${app.state} Electricity Board (demo)`]} onValue={(b) => setBest(b === BEST)} />
        <span className="hidden md:block" /><TextField name="ca" label="CA Number/Electricity Consumer Number" required={must} maxLength={20} />
        <TextField name="exciseNo" label="State Excise License No." placeholder="Enter State Excise License Number" /><TextField name="exciseName" label="Name of the person in whose name Excise Licence is held" />
      </div>
      <Actions back={back} main="Save & Continue" onMain={save} />
      {best && <Modal title="Information" onClose={() => setBest(false)} actions={<button type="button" className="btn primary" onClick={() => setBest(false)}>OK</button>}><p>Please enter Consumer Account (CA) Number provided by the BEST (The Brihanmumbai Electric Supply and Transport Undertaking)</p></Modal>}
    </FormContext>
  );
}
