import { useState } from 'react';
import DemoHint from '../../components/DemoHint';
import { TextField } from '../../components/fields';
import { ECO_OPERATORS, type EcoAddress } from '../../data/demo';
import { useFormContext } from '../../lib/form';
import { RE, str } from '../../lib/validate';
import AddressSearch from './AddressSearch';

interface Props { state: string; place: string; taken: { building: string; pin: string; as: string }[]; clearAddress: () => void }

/** Rule 14B: the address may only come from an e-commerce operator who approved the request. */
export default function OperatorAccess({ state, place, taken, clearAddress }: Props) {
  const { v, patch, errors, setErrors } = useFormContext();
  const [searching, setSearching] = useState(false);
  const status = str(v.ecoStatus);
  const gstin = str(v.ecoGstin);
  const request = () => {
    const operator = ECO_OPERATORS[gstin];
    const problem = !gstin ? 'Enter GSTIN of e-Commerce Operator' : !RE.gstin.test(gstin) ? 'Enter valid GSTIN'
      : gstin.startsWith('97') ? 'GSTIN belonging to Other Territory (State Code 97) cannot be used'
        : !operator ? 'Enter GSTIN of an e-Commerce Operator having an Active Regular registration and an Active TCS registration'
          : operator.state !== state ? 'GSTIN should belong to the State/UT where registration is being applied' : '';
    if (problem) return setErrors({ ...errors, ecoGstin: problem });
    patch({ ecoName: operator.name, ecoStatus: 'Pending' });
  };
  const choose = (a: EcoAddress) => {
    setSearching(false);
    const used = taken.find((t) => t.building === a.building && t.pin === a.pin);
    if (used) return setErrors({ ...errors, ecoAddress: `The selected address is already added as ${used.as}.` });
    patch({ ecoAddress: '', pin: a.pin, district: a.district, city: a.city, locality: a.locality, road: a.road, premises: '', building: a.building, floor: '', landmark: a.landmark, latitude: a.lat, longitude: a.lng });
  };
  return (
    <div className="p-3">
      <div className="note"><p>ⓘ Note:</p><p>i. To add address details, enter the Regular and Active GSTIN of the e-Commerce Operator whose address is proposed to be used as the “Place of Business”.</p><p>ii. Link provided to fetch the address details shall be enabled only after access request has been approved by the concerned e-Commerce Operator.</p><p>iii. To add address details of a different e-Commerce Operator, click the “Reset GSTIN” button.</p><p>iv. In case of rejection of access request by e-Commerce Operator, address details would not be available for addition.</p></div>
      <div className="grid grid-cols-2 gap-4 max-w-2xl"><TextField name="ecoGstin" label="GSTIN of e-Commerce Operator" required placeholder="Enter GSTIN" mode="upper" maxLength={15} disabled={!!status} /><TextField name="ecoName" label="Legal Name of e-Commerce Operator" placeholder="" disabled /></div>
      {status === 'Pending' && <p className="text-[#b36b00] font-bold my-2">Address Access Request Pending for Approval</p>}
      {status === 'Approved' && <p className="text-[#1f9d49] font-bold my-2">✔ Address Access Request Approved</p>}
      <div className="flex gap-1 my-2">
        {!status && <button type="button" className="btn primary" onClick={request}>Request Approval</button>}
        {status === 'Pending' && <button type="button" className="btn primary" onClick={() => patch({ ecoStatus: 'Approved' })}>⟳ Refresh</button>}
        {status && <button type="button" className="btn primary" onClick={() => { clearAddress(); patch({ ecoGstin: '', ecoName: '', ecoStatus: '' }); }}>✕ Reset GSTIN</button>}
      </div>
      <DemoHint>operator GSTINs {Object.entries(ECO_OPERATORS).map(([g, o]) => `${g} (${o.state})`).join(', ')}. The request is approved when you click REFRESH.</DemoHint>
      {status === 'Approved' && <div className="band p-3"><button type="button" className="link font-bold" onClick={() => setSearching(true)}>Click here to select the address of the {place}</button></div>}
      {errors.ecoAddress && <span className="err">{errors.ecoAddress}</span>}
      {searching && <AddressSearch gstin={gstin} name={str(v.ecoName)} state={state} place={place} onChoose={choose} onClose={() => setSearching(false)} />}
    </div>
  );
}
