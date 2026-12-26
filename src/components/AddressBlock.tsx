import type { ReactNode } from 'react';
import { COUNTRIES } from '../data/options';
import { pinStates, placeByPin, STATE_CODES } from '../data/geo';
import { getDistricts } from '../data/indiaStates';
import { useFormContext } from '../lib/form';
import { RE, str } from '../lib/validate';
import { SelectField, TextField } from './fields';
import MapPicker, { type Spot } from './MapPicker';

export const ADDRESS_KEYS = ['pin', 'state', 'district', 'city', 'locality', 'road', 'premises', 'building', 'floor', 'landmark', 'latitude', 'longitude'];

interface Props {
  /** Set for places of business: the State comes from Part A and cannot change. */
  fixedState?: string;
  /** Rule 14B: the address comes from the e-commerce operator only. */
  locked?: string; onReset?: () => void; extraButtons?: ReactNode; between?: ReactNode;
}

export default function AddressBlock({ fixedState, locked, onReset, extraButtons, between }: Props) {
  const { v, patch, errors, setErrors } = useFormContext();
  const abroad = !fixedState && !!str(v.country) && v.country !== 'India';
  const pin = str(v.pin);
  const off = !!locked;
  // As on the portal, the rest of the address opens once PIN code and State are known.
  const wait = off || (!abroad && !(RE.pin.test(pin) && (fixedState || str(v.state))));

  const onPin = (value: string) => {
    if (abroad || !RE.pin.test(value)) return;
    const known = placeByPin(value);
    const states = pinStates(value);
    if (known && (!fixedState || known.state === fixedState)) patch({ pin: value, district: known.district, city: known.city, ...(fixedState ? {} : { state: known.state }) });
    else if (!fixedState && states.length === 1) patch({ pin: value, state: states[0] });
  };
  const fromMap = ({ place, lat, lng }: Spot) => {
    if (fixedState && place.state !== fixedState) return setErrors({ ...errors, pin: `The selected location is not in ${fixedState}` });
    patch({
      ...(fixedState ? { latitude: String(lat), longitude: String(lng) } : { country: 'India', state: place.state }),
      pin: place.pin, district: place.district, city: place.city, locality: place.locality, road: place.road, premises: place.premises, landmark: place.landmark,
    });
  };
  const reset = () => { patch(Object.fromEntries(ADDRESS_KEYS.map((k) => [k, '']))); onReset?.(); };

  const pinField = <TextField name="pin" label={abroad ? 'ZIP Code' : 'PIN Code'} required info="Enter the 6 digit PIN code" mode={abroad ? undefined : 'digits'} maxLength={abroad ? 12 : 6} disabled={off} onValue={onPin} />;
  const district = <TextField name="district" label="District" required info="Select or enter the district" placeholder="Enter District Name" disabled={wait} list={getDistricts(fixedState ?? str(v.state))} />;
  const city = <TextField name="city" label="City / Town / Village" required info="Enter the city, town or village" disabled={wait} />;
  const locality = <TextField name="locality" label="Locality/Sub Locality" info="Enter the locality" placeholder="Enter Locality / Sublocality" disabled={wait} />;
  const road = <TextField name="road" label="Road / Street" required info="Enter the road or street" placeholder="Enter Road / Street / Lane" disabled={wait} />;
  const premises = <TextField name="premises" label="Name of the Premises / Building" info="Enter the building name" placeholder="Enter Name of Premises / Building" disabled={wait} />;
  const building = <TextField name="building" label="Building No. / Flat No." required info="Enter the building or flat number" placeholder="Enter Building No. / Flat No. / Door No." disabled={wait} />;
  const floor = <TextField name="floor" label="Floor No." info="Enter the floor" disabled={wait} />;
  const landmark = <TextField name="landmark" label="Nearby Landmark" info="Enter a landmark" disabled={wait} />;
  return (
    <>
      <div className="note italic text-[10.5px]">
        <p>i. Please be aware that the GST system incorporates mandatory address validations for accuracy and uniformity. These include front-end validations upon entry and back-end cross-checks with GST system geocoding engine.</p>
        <p className="mt-1">ii. Users must ensure that addresses entered align with these validations and any corresponding address proof. Your adherence helps maintain system integrity. Thank you for your cooperation.</p>
      </div>
      <MapPicker onConfirm={fromMap} locked={locked} />
      {between}
      {fixedState ? (
        <>
          <div className="grid3 band">{pinField}<div><div>State</div><div className="static">{fixedState}</div></div>{district}</div>
          <div className="grid3">{city}{locality}{road}</div>
          <div className="grid3 band">{premises}{building}{floor}</div>
          <div className="grid3">{landmark}<TextField name="latitude" label="Latitude" disabled /><TextField name="longitude" label="Longitude" disabled /></div>
        </>
      ) : (
        <>
          <div className="grid3 band"><SelectField name="country" label="Country" required options={COUNTRIES} />{pinField}<TextField name="state" label="State" required info="Enter the State" placeholder="Enter State Name" list={abroad ? undefined : Object.keys(STATE_CODES)} /></div>
          <div className="grid3">{district}{city}{locality}</div>
          <div className="grid3 band">{road}{premises}{building}</div>
          <div className="grid3">{floor}{landmark}</div>
        </>
      )}
      <div className="band p-4 text-center space-x-1">
        <button type="button" className="btn primary" disabled={off && !pin} onClick={reset}>⟳ Reset Address</button>{extraButtons}
      </div>
    </>
  );
}
