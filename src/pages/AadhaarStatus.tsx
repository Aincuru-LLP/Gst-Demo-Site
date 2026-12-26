import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import PeopleTable from '../components/PeopleTable';
import { format } from '../lib/dates';
import { selectedPeople } from '../lib/people';
import { useApp } from '../lib/store';
import { sendLinks } from '../lib/submit';

export default function AadhaarStatus() {
  const app = useApp();
  const navigate = useNavigate();
  const [message, setMessage] = useState<{ bad: boolean; text: string } | null>(null);
  const resend = () => {
    const at = new Date(app.linkSent);
    if (Date.now() - app.linkSent < 600_000) return setMessage({ bad: true, text: `The link for Aadhaar Authentication was send at ${format(at)} ${at.toTimeString().slice(0, 5)}. Please retry after 10 minutes.` });
    sendLinks(app);
    setMessage({ bad: false, text: 'The link for Aadhaar Authentication has been sent.' });
  };
  return (
    <Layout crumbs={[['Dashboard', '/dashboard'], ['Aadhaar Authentication Status']]}>
      <h1 className="title">Aadhaar Authentication</h1>
      <PeopleTable people={selectedPeople(app)} select={() => <input type="checkbox" checked disabled readOnly aria-label="Selected" />} extra={[
        { head: 'Email Address', cell: (p) => p.email }, { head: 'Mobile Number', cell: (p) => p.mobile },
        { head: 'Status', cell: (p) => (app.ekyc[p.key] ? 'Authenticated' : 'Authentication Required') }]} />
      <div className="text-right mt-3"><button type="button" className="btn primary" disabled={!!app.arn} onClick={resend}>Resend Verification Link</button></div>
      {message && <div className={message.bad ? 'bad-box' : 'good'} role={message.bad ? 'alert' : 'status'}>{message.text}</div>}
      <div className="actions"><button type="button" className="btn" onClick={() => navigate('/dashboard')}>Back</button><button type="button" className="btn primary" onClick={() => navigate('/dashboard')}>Continue</button></div>
    </Layout>
  );
}
