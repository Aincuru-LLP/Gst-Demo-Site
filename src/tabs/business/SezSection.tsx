import { DateField, FileField, SelectField, TextField } from '../../components/fields';
import Heading from '../../components/Heading';
import { SEZ_NAMES } from '../../data/options';

export default function SezSection() {
  return (
    <section>
      <div className="text-[#e10600] text-[11px] px-6 py-2"><p>I. Conversion from SEZ Unit to SEZ Developer or vice versa is allowed. For any other category, a new registration will be required.</p><p>II. Once you are registered as SEZ Unit/SEZ Developer, 'Reason to obtain Registration' cannot be changed.</p></div>
      <Heading level={4}>SEZ Details</Heading>
      <div className="grid3 band"><SelectField name="sezName" label="Select name of SEZ" required options={SEZ_NAMES} /><TextField name="sezAuthority" label="Designation of Approving Authority" required /><TextField name="sezEntity" label="SEZ entity ID" required /></div>
      <div className="grid3"><TextField name="sezOrder" label="Approval Order Number" required /><DateField name="sezOrderDate" label="Approval Date of Order" required /></div>
      <fieldset className="band"><legend>Period of Validity<span className="req">*</span></legend><div className="grid3"><DateField name="sezFrom" label="From" required /><DateField name="sezTo" label="To" required /></div></fieldset>
      <div className="p-3"><FileField name="sezLoa" label="Proof of Letter Of Approval/Permission" required maxKb={1024} /></div>
    </section>
  );
}
