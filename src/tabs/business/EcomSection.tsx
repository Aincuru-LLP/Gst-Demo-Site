import { RadioField, StdPhoneField, TextField } from '../../components/fields';
import Heading from '../../components/Heading';
import { useFormContext } from '../../lib/form';

export default function EcomSection() {
  const { v } = useFormContext();
  return (
    <>
      <div className="band p-3"><RadioField name="ecomPresence" label="Do you have physical presence in the State/Union Territory where registration is being sought?" required /></div>
      {v.ecomPresence === 'No' && (
        <section>
          <Heading level={4}>Details of Representative for the purpose of paying tax under Section 9(5)</Heading>
          <fieldset className="band"><legend>Name of Person</legend><div className="grid3"><TextField name="repFirstName" label="First Name" required /><TextField name="repMiddleName" label="Middle Name" /><TextField name="repLastName" label="Last Name" /></div></fieldset>
          <div className="grid3"><TextField name="repMobile" label="Mobile Number" required icon="mobile" prefix="+91" mode="digits" maxLength={10} /><TextField name="repEmail" label="Email Address" required icon="mail" /><TextField name="repPan" label="Permanent Account Number (PAN)" required mode="upper" maxLength={10} /></div>
          <div className="grid3 band"><StdPhoneField name="repTel" label="Telephone Number (with STD Code)" short="Telephone" /><StdPhoneField name="repFax" label="FAX Number (with STD Code)" short="Fax" /></div>
          <p className="hint px-3">ⓘ The Address of the representative appointed under Section 9(5) to be entered in the Principal Place of Business tab</p>
        </section>
      )}
    </>
  );
}
