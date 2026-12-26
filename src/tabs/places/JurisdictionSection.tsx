import { useEffect, useRef, useState } from 'react';
import { SelectField } from '../../components/fields';
import Modal from '../../components/Modal';
import { jurisdictions, placeByPin, STATE_CODES } from '../../data/geo';
import { useFormContext } from '../../lib/form';
import { str } from '../../lib/validate';

export const GUJARAT = 'Gujarat';
export const addressReady = (v: Record<string, unknown>) => ['pin', 'district', 'city', 'road', 'building'].every((k) => !!str(v[k]));

export default function JurisdictionSection({ state }: { state: string }) {
  const { v, patch } = useFormContext();
  const [dialog, setDialog] = useState<'' | 'leave' | 'list'>('');
  const gujarat = state === GUJARAT;
  const pin = str(v.pin), district = str(v.district);
  const j = jurisdictions(pin, district);
  // unitMode is used for Gujarat only: '' not fetched yet, auto = one result (read only), manual = pick from the list.
  const mode = str(v.unitMode);
  const address = ['pin', 'district', 'city', 'locality', 'road', 'premises', 'building', 'floor', 'landmark', 'latitude', 'longitude'].map((k) => str(v[k])).join('|');
  const area = `${pin}|${district}`;
  const seen = useRef({ address, area });
  useEffect(() => {
    const areaChanged = seen.current.area !== area, addressChanged = seen.current.address !== address;
    seen.current = { address, area };
    const [commissionerate = '', division = '', range = ''] = (!gujarat && j.suggested) || [];
    const change = {
      ...(areaChanged ? { commissionerate, division, range } : {}),
      ...(gujarat ? (addressChanged ? { unit: '', unitMode: '' } : {}) : areaChanged ? { unit: j.suggested ? j.units[0] : '' } : {}),
    };
    if (Object.keys(change).length) patch(change);
  });
  const divisions = j.centre[str(v.commissionerate)] ?? {};
  return (
    <div>
      <p className="p-3">ⓘ {gujarat && mode === 'auto' ? 'The State Jurisdiction is suggested based on the geographical coordinates provided. If the suggested jurisdiction appears to be incorrect, you may reset it.'
        : 'The State and Centre jurisdiction(s) suggested below are indicative and based on the selected location. The Applicant/Taxpayer is advised to verify the suggested jurisdiction(s) and, if necessary, select the appropriate jurisdiction from the drop-down list.'}</p>
      <div className="grid3 band">
        <div><div>State Jurisdiction</div><div className="mt-1">{j.units.length ? 'unit' : ''}</div></div>
        <SelectField name="unit" label="Sector / Circle / Ward /Charge / Unit" required info={mode === 'auto' ? 'Suggested jurisdiction' : 'Kindly select correct Jurisdiction'} options={j.units} disabled={gujarat && mode !== 'manual'} />
        {gujarat && mode && <div className="pt-5"><button type="button" className="btn primary" onClick={() => patch({ unit: '', unitMode: 'manual' })}>⟳ Reset Jurisdiction</button></div>}
      </div>
      <p className="p-3">Center Jurisdiction ( ⓘ Refer the <button type="button" className="link" onClick={() => setDialog('leave')}>link</button> for Center Jurisdiction )</p>
      <div className="grid3">
        <SelectField name="commissionerate" label="Commissionerate" required options={Object.keys(j.centre)} onValue={() => patch({ division: '', range: '' })} />
        <SelectField name="division" label="Division" required options={Object.keys(divisions)} onValue={() => patch({ range: '' })} />
        <SelectField name="range" label="Range" required options={divisions[str(v.division)] ?? []} />
      </div>
      {dialog === 'leave' && <Modal title="Information" onClose={() => setDialog('')} actions={<><button type="button" className="btn" onClick={() => setDialog('')}>Cancel</button><button type="button" className="btn primary" onClick={() => setDialog('list')}>Proceed</button></>}><p>This screen shall take you to a web page outside GST Portal.</p><p>For any queries regarding the content of the linked page, please contact the webmaster of the concerned website.</p></Modal>}
      {dialog === 'list' && <Modal title="List of States and Union Territories (demo)" tone="plain" wide onClose={() => setDialog('')} actions={<button type="button" className="btn" onClick={() => setDialog('')}>Close</button>}>
        <p>{Object.keys(STATE_CODES).sort().join(', ')}</p><p><b>Jurisdictions for PIN {pin || '(not entered)'}:</b> {Object.entries(j.centre).flatMap(([c, ds]) => Object.entries(ds).flatMap(([d, rs]) => rs.map((r) => `${c} / ${d} / ${r}`))).join('; ') || 'none'}</p></Modal>}
    </div>
  );
}

/** What GET STATE JURISDICTION answers: one result for a known place, otherwise a list to choose from. */
export function fetchUnit(v: Record<string, unknown>): { unit: string; unitMode: string } {
  const pin = str(v.pin);
  const { units } = jurisdictions(pin, str(v.district));
  return placeByPin(pin) || units.length === 1 ? { unit: units[0], unitMode: 'auto' } : { unit: '', unitMode: 'manual' };
}
