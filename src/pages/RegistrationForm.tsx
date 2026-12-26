import { useEffect, type ComponentType } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import Layout from '../components/Layout';
import { patchApp, useApp } from '../lib/store';
import { profile, tabsOf } from '../lib/tabs';
import type { Application, TabId } from '../lib/types';
import AadhaarTab from '../tabs/AadhaarTab';
import AdditionalTab from '../tabs/AdditionalTab';
import BankTab from '../tabs/BankTab';
import BusinessTab from '../tabs/BusinessTab';
import GoodsTab from '../tabs/GoodsTab';
import PeopleTab from '../tabs/PeopleTab';
import PrincipalTab from '../tabs/PrincipalTab';
import RepresentativeTab from '../tabs/RepresentativeTab';
import StateTab from '../tabs/StateTab';
import VerificationTab from '../tabs/VerificationTab';

export interface TabProps { app: Application; next: () => void; back: () => void; open: (tab: TabId) => void }
const PAGES: Record<TabId, ComponentType<TabProps>> = {
  business: BusinessTab, promoters: (p) => <PeopleTab {...p} kind="promoter" />, signatory: (p) => <PeopleTab {...p} kind="signatory" />, representative: RepresentativeTab,
  principal: PrincipalTab, additional: AdditionalTab, goods: GoodsTab, bank: BankTab, state: StateTab, aadhaar: AadhaarTab, verification: VerificationTab,
};

export default function RegistrationForm() {
  const app = useApp();
  const navigate = useNavigate();
  const { tab } = useParams();
  const tabs = tabsOf(app);
  const at = tabs.findIndex((t) => t.id === tab);
  useEffect(() => { window.scrollTo(0, 0); }, [tab]); // braces matter: new Chrome versions return a promise here
  if (app.status !== 'Draft') return <Navigate to="/registration/acknowledgement" replace />; // also reached at the moment of submission
  if (at < 0) return <Navigate to="/registration/form/business" replace />;
  const open = (id: TabId) => navigate(`/registration/form/${id}`);
  const Page = PAGES[tabs[at].id];
  const master = app.kind === 'master';
  const top: [string, string][] = [['Application Type', master ? 'Multi-State Registration' : 'New Registration'], ['Due Date to Complete', app.expiry], ['Last Modified', app.modified], ...(master ? [] : [['Profile', `${profile(app)}%`] as [string, string]])];
  return (
    <Layout crumbs={[['Dashboard', '/dashboard'], [tabs[at].label]]} bare>
      <div className="ticker" aria-hidden="true"><span>Mobile number/e-mail id linked with Aadhaar can be verified on the UIDAI website. Please wait 60 seconds before regenerating the OTP for Aadhaar authentication on GST portal.</span></div>
      <div className="bg-[#fff07a] grid grid-cols-2 md:grid-cols-4 gap-2 px-5 py-3 mb-3">{top.map(([a, b]) => <div key={a}><div>{a}</div><div className="text-[14px]">{b}</div></div>)}</div>
      {master && <h2 className="font-head text-[17px] text-navy mb-1">Common Registration Information</h2>}
      <div className="tabs" role="tablist" aria-label="Application sections">
        {tabs.map((t, i) => (
          <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-selected={i === at} aria-controls="tab-panel" className={`tab ${app.done[t.id] ? 'done' : ''}`} onClick={() => open(t.id)}><Icon name={t.icon} size={24} />{t.label}</button>
        ))}
      </div>
      <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${tabs[at].id}`} className="bg-white p-4">
        {app.notice && <div className="good flex justify-between gap-3"><span>{app.notice}</span><button type="button" aria-label="Hide notice" onClick={() => patchApp(app.trn, { notice: '' })}>×</button></div>}
        {master && <p className="text-[#e10600] font-bold my-2">Please carefully review and verify all information entered under Common Registration Information before proceeding. The information provided will be automatically populated in the respective State-specific TRNs generated upon submission.</p>}
        {app.fromMaster && <p className="text-[#e10600] font-bold my-2">Please carefully review all the information provided in this TRN. Common Registration Information entered in the Master TRN has been auto-populated in this Individual TRN. You are requested to verify the completeness and correctness of all the details before proceeding.</p>}
        <Page key={`${app.trn}-${tab}`} app={app} open={open} next={() => tabs[at + 1] && open(tabs[at + 1].id)} back={() => (at ? open(tabs[at - 1].id) : navigate('/dashboard'))} />
      </div>
    </Layout>
  );
}
