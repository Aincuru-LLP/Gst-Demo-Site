import { useState } from 'react';
import Actions from '../components/Actions';
import { CheckField, DateField, FileField, RadioField, SelectField, TextField, ToggleField } from '../components/fields';
import Heading from '../components/Heading';
import Mandatory from '../components/Mandatory';
import Modal from '../components/Modal';
import RestrictedGoods from '../components/RestrictedGoods';
import { isRestricted } from '../data/hsn';
import { getDistricts } from '../data/indiaStates';
import { CONSTITUTIONS, constitutionProofs, OPC, REASON, REASONS } from '../data/options';
import { checkBusiness, fixedReason, settle } from '../lib/business';
import { format, parse } from '../lib/dates';
import { FormContext, showFirstError, useForm } from '../lib/form';
import { saveTab } from '../lib/store';
import type { Value, Values } from '../lib/types';
import { isOn, str } from '../lib/validate';
import type { TabProps } from '../pages/RegistrationForm';
import CasualSection from './business/CasualSection';
import CompositionSection from './business/CompositionSection';
import EcomSection from './business/EcomSection';
import ExistingList from './business/ExistingList';
import SezSection from './business/SezSection';
import TradeNames from './business/TradeNames';

const REFUSED = 'Restricted goods are not allowed for the “Manufacturers, other than manufacturers of such goods as may be notified by the Government for which option is not available” under Composition';

export default function BusinessTab({ app, next, back }: TabProps) {
  const base = useForm(app.business);
  const [dialog, setDialog] = useState<'' | 'confirm' | 'refused'>('');
  const [agreed, setAgreed] = useState(false);
  const master = app.kind === 'master';
  const { v } = base;
  const constitution = str(v.constitution);
  const rule14b = v.rule14b === 'Yes';
  const sez = isOn(v.sezUnit) || isOn(v.sezDev);
  const any14bConflict = sez || isOn(v.casual) || isOn(v.composition) || isOn(v.ecom95) || v.rule14a === 'Yes';

  // One entry point for changes, so that dependent answers are always settled together.
  const set = (key: string, value: Value) => {
    const draft: Values = { ...v, [key]: value };
    if (key === 'reason') Object.assign(draft, { sezUnit: value === REASON.sezUnit, sezDev: value === REASON.sezDev, ecom95: value === REASON.ecom95 });
    if (key === 'constitution') Object.assign(draft, { proofType: '', proofFile: '' });
    if (key === 'casualFrom') {
      const from = parse(str(value));
      draft.casualTo = from ? format(new Date(from.getFullYear(), from.getMonth(), from.getDate() + 89)) : '';
      draft.liabilityDate = from ? str(value) : '';
    }
    const trigger = key === 'reason' ? (value === REASON.sezUnit ? 'sezUnit' : value === REASON.sezDev ? 'sezDev' : value === REASON.ecom95 ? 'ecom95' : key) : key;
    base.patch(settle(draft, trigger));
  };
  const form = { ...base, set };

  const store = (confirmed = app.compositionConfirmed) => {
    const flipped14b = (app.business.rule14b === 'Yes') !== rule14b;
    saveTab(app, 'business', {
      business: v, compositionConfirmed: confirmed,
      ...(flipped14b ? { principal: {}, places: [], placeCount: '' } : {}),
      done: { ...app.done, ...(app.business.constitution !== v.constitution ? { promoters: false } : {}), ...(flipped14b ? { principal: false, additional: false } : {}) },
    });
    next();
  };
  const save = () => {
    const errors = checkBusiness(v, app);
    base.setErrors(errors);
    if (Object.keys(errors).length) return showFirstError();
    if (isOn(v.composition) && isOn(v.compManufacturer) && !app.compositionConfirmed) return setDialog('confirm');
    store();
  };

  const tradeName = <TextField name="tradeName" label="Trade Name" info="Enter the trade name of your business" />;
  const constitutionField = <SelectField name="constitution" label="Constitution of Business" required={!master} info="This will be validated with the CBDT database for a match with the PAN" options={CONSTITUTIONS} />;
  const others = constitution === 'Others' && <TextField name="constitutionOther" label="Others (Please specify)" required={!master} placeholder="Enter details" />;
  const commencement = <DateField name="commencementDate" label="Date of commencement of Business" required={!master} info="Select the date on which the business started" from="From" />;
  const fact = (label: string, value: string) => <div><div>{label}</div><div className="static">{value}</div></div>;

  return (
    <FormContext value={form}>
      {!master && <Mandatory />}
      <Heading>Details of your Business</Heading>
      <div className="grid3 band">{fact('Legal Name of the Business', app.legalName)}{fact('Permanent Account Number (PAN)', app.pan)}{master ? tradeName : fact('Date of Creation of PAN', 'Pan date not available')}</div>
      {!master && <div className="grid3">{tradeName}{constitutionField}{others}</div>}
      <TradeNames app={app} enabled={!!str(v.tradeName).trim()} />
      {master ? (
        <>
          <div className="grid3">{constitutionField}{others}{commencement}</div>
          <div className="p-3 band">{fact('Name of the States/UTs', app.states.join(', '))}</div>
        </>
      ) : (
        <>
          <div className="grid3">{fact('Name of the State/UT', app.state)}<SelectField name="district" label="District" required info="Select the district of your business" options={getDistricts(app.state)} /></div>
          <div className="p-3 band"><ToggleField name="casual" label="Are you applying for registration as a casual taxable person?" info="A person who occasionally undertakes taxable transactions where there is no fixed place of business" disabled={sez || rule14b || isOn(v.composition)} /></div>
          {isOn(v.casual) && <CasualSection app={app} />}
          <div className="p-3"><ToggleField name="composition" label="Option For Composition" info="Select Yes to opt for the Composition Levy" disabled={sez || rule14b || isOn(v.casual)} /></div>
          {isOn(v.composition) && <CompositionSection hasRestricted={app.goods.some((g) => isRestricted(g.code))} onRefused={() => setDialog('refused')} />}
          <div className="grid3 band"><ToggleField name="sezUnit" label="Are you applying for registration as a SEZ Unit?" disabled={rule14b || isOn(v.sezDev)} /><ToggleField name="sezDev" label="Are you applying for registration as a SEZ Developer?" disabled={rule14b || isOn(v.sezUnit)} /></div>
          {sez && <SezSection />}
          <div className="p-3"><ToggleField name="ecom95" label="Are you applying for registration as an E-commerce operator liable to pay tax under Section 9(5)?" disabled={rule14b || sez} /></div>
          {isOn(v.ecom95) && <EcomSection />}
          <div className="p-3 band space-y-2">
            <RadioField name="rule14a" label="Option for registration under Rule 14A" required disabled={rule14b} />
            {v.rule14a === 'Yes' && <CheckField name="decl14a" label="I hereby declare that aforesaid business shall abide by the conditions and restrictions specified in the Act or the rules for opting to register under Rule 14A." />}
            <p>ⓘ You may avail option under Rule 14A if the ITC to be passed on is less than or equal to 2.5 lakhs per month, otherwise please click on <b>'No'</b>. Further, to avail said option, Aadhaar Authentication is mandatory. Please note that by filing this application under Rule 14A, you are also declaring that the aforesaid business shall abide by the conditions and restrictions specified in the Act or the rules for opting to register under rule 14A.</p>
            <RadioField name="rule14b" label="Option for Registration under Rule 14B" required disabled={any14bConflict} />
            <p>ⓘ You may opt for registration under Rule 14B if you have an Active and Regular GSTIN on your PAN, you do not have a physical presence in the State/UT for which registration is being sought, the Home State GSTIN is not registered under Rule 14A, and the total output tax liability comprising CGST, SGST/UTGST, and IGST on supplies made to registered persons does not exceed 2.5 lakh per month. The registration obtained under this option shall not be used for making non e-Commerce supplies.</p>
            {rule14b && (
              <>
                <CheckField name="decl14b" label="I hereby declare that the aforesaid business shall abide by the conditions and restrictions specified in the Act or the rules for opting to register under rule 14B." />
                <div className="max-w-xs"><TextField name="homeGstin" label="Enter GSTIN where you have physical presence in other state" required mode="upper" maxLength={15} info="An active regular GSTIN on the same PAN in another State/UT" placeholder="Enter GSTIN" /></div>
              </>
            )}
          </div>
          <div className="grid3">
            <div><SelectField name="reason" label="Reason to obtain registration" required info="Select the reason to obtain registration" options={REASONS} off={[REASON.rule14b, ...(v.rule14a === 'Yes' ? [REASON.isd] : [])]} disabled={!!fixedReason(v)} />
              {rule14b && <p className="hint">ⓘ Reason to obtain registration is fixed to Taxable person supplying through e-Commerce portal for Rule 14B option.</p>}</div>
            {commencement}
            <DateField name="liabilityDate" label="Date on which liability to register arises" required={v.reason !== REASON.voluntary} info="The date on which the business became liable for registration" disabled={v.reason === REASON.voluntary || isOn(v.casual)} />
          </div>
        </>
      )}
      <ExistingList app={app} required={!master && constitution === OPC} error={base.errors.existing} />
      {!master && (
        <section>
          <Heading info="Upload clear and complete documents">Document Upload</Heading>
          {constitution && constitution !== 'Proprietorship' && (
            <div className="band p-3 max-w-2xl space-y-2"><SelectField name="proofType" label="Proof of Constitution of Business" required options={constitutionProofs(constitution)} />
              <FileField name="proofFile" label="Upload Proof of Constitution of Business" required maxKb={1024} /></div>
          )}
          <div className="p-3"><FileField name="tradeDoc" label="Document for Trade Name" maxKb={5120} /></div>
          <p className="text-[#e10600] text-[11px] px-3">Review the uploaded document for accuracy and clarity. If needed, delete and reupload.</p>
        </section>
      )}
      <Actions back={back} main="Save & Continue" onMain={save} />
      {dialog === 'refused' && <Modal title="Error" tone="error" onClose={() => setDialog('')} actions={<button type="button" className="btn" onClick={() => setDialog('')}>OK</button>}><p>{REFUSED}</p></Modal>}
      {dialog === 'confirm' && (
        <Modal title="Confirmation" tone="plain" wide onClose={() => setDialog('')} actions={<><button type="button" className="btn" onClick={() => setDialog('')}>Cancel</button><button type="button" className="btn primary" disabled={!agreed} onClick={() => { setDialog(''); store(true); }}>Confirm</button></>}>
          <p>The registered person shall be eligible to opt for composition levy only if he is not a manufacturer of such goods as may be notified by the Government. Please ensure you are not a manufacturer of any of the below commodities:</p>
          <RestrictedGoods />
          <div className="flex gap-2"><input id="not-manufacturer" type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /><label htmlFor="not-manufacturer">I hereby confirm that I am not in the business of manufacturing any of the commodities listed above.</label></div>
        </Modal>
      )}
    </FormContext>
  );
}
