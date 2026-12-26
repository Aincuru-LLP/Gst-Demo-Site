import { placeByPin } from '../data/geo';
import type { Values } from '../lib/types';
import { str } from '../lib/validate';
import Modal from './Modal';

/** Step 21(b), notes 5(a) and 5(b): the portal asks before it saves a doubtful locality. */
export function localityProblem(v: Values): string {
  if (str(v.country) && v.country !== 'India') return '';
  const locality = str(v.locality).trim().toLowerCase();
  if (!locality) return 'You have not filled Locality/Sub-Locality. Do you want to save details and proceed further?';
  const known = placeByPin(str(v.pin))?.locality.toLowerCase();
  return known && known !== locality ? 'Locality/Sub-Locality is not matching with the Pin-Code. Do you want to save the details?' : '';
}

export default function LocalityWarning({ text, onYes, onNo }: { text: string; onYes: () => void; onNo: () => void }) {
  return (
    <Modal title="Warning" onClose={onNo} actions={<><button type="button" className="btn" onClick={onYes}>Yes</button><button type="button" className="btn primary" onClick={onNo}>No</button></>}>
      <p>{text}</p>
    </Modal>
  );
}
