import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useApp } from '../lib/store';

export default function Acknowledgement() {
  const master = useApp().kind === 'master';
  return (
    <Layout crumbs={[['Dashboard', '/dashboard'], [master ? 'Acknowledgement' : 'Application for New Registration']]}>
      <div role="status">
        <h1 className="text-[15px] text-navy"><span className="text-[#3c8f1c]">✔</span> SUCCESS</h1>
        {master ? <p>Thank you for the submission. State specific TRNs will be generated and sent to your e-mail address in next 15 minutes.</p>
          : <><p>Thank you for submission.</p><p>System will verify / validate the information submitted after which acknowledgement will be sent in next 15 minutes.</p></>}
      </div>
      <p className="mt-6">See the <Link to="/demo/inbox">Demo Inbox</Link> for the messages, or go back to the <Link to="/dashboard">Dashboard</Link>.</p>
    </Layout>
  );
}
