import { useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Actions from '../components/Actions';
import Heading from '../components/Heading';
import Modal from '../components/Modal';
import RestrictedGoods from '../components/RestrictedGoods';
import RowButtons from '../components/RowButtons';
import { HSN, isRestricted, SAC, type Code } from '../data/hsn';
import { patchApp, saveTab } from '../lib/store';
import { masterHasDetails, submitMaster } from '../lib/submit';
import { isOn } from '../lib/validate';
import type { TabProps } from '../pages/RegistrationForm';

export default function GoodsTab({ app, next, back }: TabProps) {
  const id = useId();
  const navigate = useNavigate();
  const [goods, setGoods] = useState(true);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState<'' | 'warn' | 'empty'>('');
  const master = app.kind === 'master';
  const key = goods ? 'goods' : 'services';
  const list = app[key];
  const restricted = goods && isOn(app.business.composition) && isOn(app.business.compManufacturer);
  const text = query.trim().toLowerCase();
  const hits = text.length < 2 ? [] : (goods ? HSN : SAC).filter((c) => (c.code.startsWith(text) || text.startsWith(c.code) || c.text.toLowerCase().includes(text)) && !(restricted && isRestricted(c.code))).slice(0, 12);
  const switchTo = (g: boolean) => { setGoods(g); setQuery(''); setError(''); };
  const put = (rows: Code[]) => {
    const other = goods ? app.services : app.goods;
    patchApp(app.trn, { [key]: rows, done: { ...app.done, goods: !!app.done.goods && rows.length + other.length > 0 } });
  };
  const add = (c: Code) => {
    setQuery('');
    if (list.some((x) => x.code === c.code)) return setError('This code is already added.');
    if (list.length >= 5) return setError(`You can add maximum 5 ${goods ? 'commodities' : 'services'}.`);
    setError('');
    put([...list, c]);
  };
  const save = () => {
    if (master) return setDialog(masterHasDetails(app) ? 'warn' : 'empty');
    if (!app.goods.length && !app.services.length) return setError('Add at least one commodity or service to proceed.');
    saveTab(app, 'goods', {});
    next();
  };
  return (
    <>
      <div className="flex border-b border-[#ddd] mb-2">{[true, false].map((g) => <button key={String(g)} type="button" aria-pressed={goods === g} className={`px-4 py-2 ${goods === g ? 'border-b-2 border-teal text-[#555]' : 'text-[#337ab7]'}`} onClick={() => switchTo(g)}>{g ? 'Goods' : 'Services'}</button>)}</div>
      {error && <div className="bad-box" role="alert">{error}</div>}
      <Heading>{goods ? 'Details of Goods / Commodities supplied by the business' : 'Details of Services offered by the Business'}</Heading>
      <p className="border-b border-[#ddd] py-2 mb-4">Please specify top 5 {goods ? 'Commodities' : 'services'}</p>
      <div className="max-w-md relative">
        <label htmlFor={id}>{goods ? 'Search HSN Chapter by Name or Code' : 'Search by Name or Code'}</label>
        <input id={id} className="control mt-1" autoComplete="off" placeholder={goods ? 'Search HSN Chapter' : 'Search Service Classification Code'} value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && hits[0] && add(hits[0])} />
        {text.length >= 2 && <ul role="listbox" aria-label="Search results" className="absolute z-20 w-full max-h-64 overflow-auto bg-[#add8e6] shadow">
          {hits.map((c) => <li key={c.code} role="option" aria-selected="false" className="p-2 cursor-pointer hover:bg-[#8cc6da]" onClick={() => add(c)}><div>{c.code}</div><div>{c.text}</div></li>)}
          {!hits.length && <li className="p-2 bg-white text-[#888]">No Results Found</li>}
        </ul>}
      </div>
      {restricted && <div className="mt-4"><p>ⓘ Select HSN in compliance with the eligibility to opt for composition levy under Section 10 of the CGST Act. The registered person shall be eligible to opt, if he is not a manufacturer of such goods as may be notified by the Government on the recommendations of the Council. Please ensure you are not a manufacturer of any of the below commodities:</p><RestrictedGoods /></div>}
      {list.length > 0 && <div className="mt-5"><Heading level={4}>{goods ? 'List of Goods' : 'List of Services'}</Heading><table className="table"><thead><tr><th>Sl No</th><th>{goods ? 'HSN Code (4 digit)' : 'Service Classification Code'}</th><th>Description of {goods ? 'Goods' : 'Services'}</th><th>Action</th></tr></thead>
        <tbody>{list.map((c, i) => <tr key={c.code}><td>{i + 1}</td><td>{c.code}</td><td>{c.text}</td><td><RowButtons name={c.code} onDelete={() => { setError(''); put(list.filter((x) => x.code !== c.code)); }} /></td></tr>)}</tbody></table></div>}
      <p className="hint mt-3">Demo list: a sample of HSN and service codes, not the full tariff.</p>
      <Actions back={back} main={master ? 'Submit' : 'Save & Continue'} onMain={save} />
      {dialog === 'empty' && <Modal title="Error" tone="error" onClose={() => setDialog('')} actions={<button type="button" className="btn" onClick={() => setDialog('')}>OK</button>}><p>No details have been provided in Common Registration Information form. Kindly provide details in at least one field before submitting the application.</p></Modal>}
      {dialog === 'warn' && <Modal title="Warning" onClose={() => setDialog('')} actions={<><button type="button" className="btn" onClick={() => setDialog('')}>Cancel</button><button type="button" className="btn primary" onClick={() => { submitMaster(app); navigate('/registration/acknowledgement'); }}>Proceed</button></>}><p>The information entered under Common Registration Information will be automatically populated in the respective State-specific TRNs generated upon submission. Please carefully verify all details, including the accuracy and completeness of the information entered, before submission. It is important to review the Common Registration Information once again before submission to avoid any discrepancies in the State-specific TRNs.</p></Modal>}
    </>
  );
}
