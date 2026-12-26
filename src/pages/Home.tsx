import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { DEMO_PAN } from '../data/demo';

const CASES: [string, string][] = [
  [DEMO_PAN.plain, 'New applicant, straight through'],
  [DEMO_PAN.existing, 'Existing registrations on the PAN, with the offer to auto-populate Part B'],
  [DEMO_PAN.turnover, 'Composition refused at submission: turnover above the limit'],
  [DEMO_PAN.mismatch, 'Composition category differs from other registrations'],
  [DEMO_PAN.rule14a, 'Rule 14A already used in the State'],
  [DEMO_PAN.rule14b, 'Rule 14B already used in the State'],
  [DEMO_PAN.section29, 'Rule 14B with a Home State GSTIN under cancellation (33AAAPS5555S1ZQ)'],
];

export default function Home() {
  return (
    <Layout>
      <h1 className="title !text-xl">Practise GST registration (FORM GST REG-01)</h1>
      <p className="my-3">The screens follow the public GST user guide for a Normal Taxpayer: Part A, Part B with all its tabs, submission and Aadhaar e-KYC. OTPs and e-mails arrive in the <Link to="/demo/inbox">Demo Inbox</Link>.</p>
      <div className="flex flex-wrap gap-2 my-4">
        <Link className="btn primary hover:no-underline" to="/registration/new">Register now</Link>
        <Link className="btn hover:no-underline" to="/registration/new?mode=trn">Continue with a TRN</Link>
        <Link className="btn hover:no-underline" to="/registration/multi-state">Multi-State Registration</Link>
        <Link className="btn hover:no-underline" to="/registration/track">Track Application Status</Link>
      </div>
      <h2 className="subtitle">Demo PANs</h2>
      <table className="table boxed mt-2"><thead><tr><th>PAN</th><th>What it shows</th></tr></thead><tbody>
        {CASES.map(([pan, text]) => <tr key={pan}><td><code>{pan}</code></td><td>{text}</td></tr>)}
      </tbody></table>
    </Layout>
  );
}
