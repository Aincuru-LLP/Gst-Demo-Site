import Actions from '../components/Actions';
import { ToggleField } from '../components/fields';
import { saveTab } from '../lib/store';
import type { Values } from '../lib/types';
import { isOn, str } from '../lib/validate';
import type { TabProps } from '../pages/RegistrationForm';
import PlaceForm from './places/PlaceForm';

export default function PrincipalTab({ app, next, back }: TabProps) {
  const save = (v: Values) => {
    const more = isOn(v.hasAdditional);
    saveTab(app, 'principal', { principal: v, ...(more ? {} : { places: [], placeCount: '', done: { ...app.done, additional: false } }) });
    next();
  };
  return <PlaceForm app={app} principal initial={app.principal} onSave={save} taken={app.places.map((p) => ({ building: str(p.building), pin: str(p.pin), as: 'Additional Place of Business' }))}
    footer={<div className="p-3"><ToggleField name="hasAdditional" label="Have Additional Place of Business" /></div>}
    actions={(onMain) => <Actions back={back} main="Save & Continue" onMain={onMain} />} />;
}
