import { useState } from 'react';
import Actions from '../components/Actions';
import Heading from '../components/Heading';
import RowButtons from '../components/RowButtons';
import { stakeholderTitle } from '../data/options';
import { saveTab, patchApp } from '../lib/store';
import type { Application, Errors, Values } from '../lib/types';
import { checkPerson, fullName, isOn } from '../lib/validate';
import type { TabProps } from '../pages/RegistrationForm';
import PersonForm from './PersonForm';

const sameId = (a: Values, b: Values) => (a.pan ? a.pan === b.pan : !!a.passport && a.passport === b.passport);

/** Promoter / Partners and Authorized Signatory work the same way: a form, then a list. */
export default function PeopleTab({ app, next, back, kind }: TabProps & { kind: 'promoter' | 'signatory' }) {
  const promoter = kind === 'promoter';
  const list = promoter ? app.promoters : app.signatories;
  const tab = promoter ? 'promoters' : 'signatory';
  const [at, setAt] = useState<number | null>(list.length ? null : 0);
  const [round, setRound] = useState(0);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const constitution = String(app.business.constitution ?? '');
  const master = app.kind === 'master';
  const single = promoter && ['Proprietorship', 'Hindu Undivided Family'].includes(constitution);
  const full = list.length >= (single ? 1 : 10);
  const role = promoter ? stakeholderTitle(constitution) : 'Authorized Signatory';
  const incomplete = (rows: Values[]) => rows.some((p) => Object.keys(checkPerson(p, kind, constitution, master)).length > 0);
  const ready = (rows: Values[]) => rows.length > 0 && !incomplete(rows) && (promoter || master || rows.some((s) => isOn(s.primary)));
  const show = (i: number | null) => { setMessage(null); setAt(i); setRound(round + 1); };

  const extra = (v: Values): Errors => {
    const others = list.filter((_, i) => i !== at);
    const errors: Errors = {};
    if (others.some((o) => sameId(o, v))) errors[v.pan ? 'pan' : 'passport'] = 'Details of a person with this number are already added';
    if (!promoter && isOn(v.primary) && others.some((o) => isOn(o.primary))) errors.primary = 'Only one person can be the Primary Authorized Signatory';
    return errors;
  };
  const save = (v: Values) => {
    const old = list[at ?? 0];
    const rows = at !== null && at < list.length ? list.map((p, i) => (i === at ? v : p)) : [...list, v];
    const patch: Partial<Application> = { done: { ...app.done, aadhaar: false } };
    if (promoter) {
      patch.promoters = rows;
      const linked = app.signatories.findIndex((s) => sameId(s, v) || (old && sameId(s, old)));
      if (isOn(v.alsoSignatory)) {
        const { alsoSignatory: _a, designatedPartner: _d, ...copy } = v;
        patch.signatories = linked < 0 ? [...app.signatories, copy] : app.signatories.map((s, i) => (i === linked ? { ...s, ...copy } : s));
        if (linked < 0) patch.done = { ...patch.done, signatory: false };
      } else if (old && isOn(old.alsoSignatory) && linked >= 0) {
        patch.signatories = app.signatories.filter((_, i) => i !== linked);
        patch.done = { ...patch.done, signatory: false };
      }
    } else patch.signatories = rows;
    saveTab(app, tab, patch, ready(rows));
    setAt(null);
    setMessage({ ok: true, text: `${role} details saved successfully.` });
    window.scrollTo(0, 0);
  };
  const remove = (i: number) => {
    const rows = list.filter((_, n) => n !== i);
    patchApp(app.trn, { [promoter ? 'promoters' : 'signatories']: rows, aadhaar: { ...app.aadhaar, people: [] }, done: { ...app.done, [tab]: ready(rows), aadhaar: false } });
    show(null);
  };
  const proceed = () => {
    if (!master && !list.length) return setMessage({ ok: false, text: `Add at least one ${role} to proceed.` });
    if (incomplete(list)) return setMessage({ ok: false, text: `Some mandatory details are missing for one or more ${promoter ? 'Promoters/Partners' : 'Authorized Signatories'}. Please complete all required fields and click "Save" to proceed.` });
    if (!ready(list) && !master) return setMessage({ ok: false, text: 'Please select one Primary Authorized Signatory to proceed.' });
    saveTab(app, tab, {}, list.length > 0);
    next();
  };

  if (at !== null) {
    return <PersonForm key={`${at}-${round}`} kind={kind} title={`Details of ${role}`} constitution={constitution} master={master} initial={list[at] ?? {}} extra={extra} onSave={save}
      back={list.length ? () => show(null) : back} onShowList={() => show(null)} onAddNew={() => show(list.length)} addNewOff={full || at >= list.length} />;
  }
  return (
    <>
      {message && <div className={message.ok ? 'good' : 'bad-box'} role="alert">{message.text}</div>}
      <Heading>{promoter ? 'Details of Stakeholders' : 'Details of Authorized Signatory'}</Heading>
      {promoter ? <p className="text-right text-[11px] my-1">★ Promoter, also Authorized Signatory</p> : <p className="text-right text-[11px] my-1">★ Primary Authorized Signatory</p>}
      {list.length ? (
        <table className="table"><thead><tr><th>Sl No</th><th>Name</th><th>Designation / Status</th><th>Actions</th></tr></thead><tbody>
          {list.map((p, i) => <tr key={i}><td>{i + 1}</td><td>{isOn(promoter ? p.alsoSignatory : p.primary) && '★ '}{fullName(p)}</td><td>{String(p.designation ?? '')}</td><td><RowButtons name={fullName(p)} onEdit={() => show(i)} onDelete={() => remove(i)} /></td></tr>)}
        </tbody></table>
      ) : <p className="note">No records added.</p>}
      <Actions back={back} onAddNew={() => show(list.length)} addNewOff={full} main="Continue" onMain={proceed} />
    </>
  );
}
