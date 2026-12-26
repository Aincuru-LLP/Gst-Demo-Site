import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { resetDemo, useDb } from '../lib/store';

export default function Inbox() {
  const { messages } = useDb();
  return (
    <Layout crumbs={[['Home', '/'], ['Demo Inbox']]}>
      <div className="flex justify-between items-center"><h1 className="text-[15px]">Demo Inbox</h1><button type="button" className="btn danger" onClick={() => window.confirm('Delete all demo applications and messages in this browser?') && resetDemo()}>Reset demo data</button></div>
      <p className="my-2">Every e-mail and SMS that the portal would send appears here. Nothing is really sent.</p>
      {messages.length === 0 && <p>No messages yet.</p>}
      <ul className="space-y-2">{messages.map((m) => (
        <li key={m.id} data-testid="message" className="border border-[#ddd] p-3">
          <div className="flex justify-between"><b>{m.subject}</b><span className="text-[#777]">{m.at}</span></div>
          <div className="text-[#777]">To: {m.to}</div><p className="mt-1 break-words">{m.body}</p>{m.link && <Link to={m.link}>Open link</Link>}
        </li>))}
      </ul>
    </Layout>
  );
}
