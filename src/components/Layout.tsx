import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { setDb, useDb } from '../lib/store';

interface Props { crumbs?: [string, string?][]; children: ReactNode; bare?: boolean }

export default function Layout({ crumbs, children, bare }: Props) {
  const { session } = useDb();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const logout = () => { setDb((d) => ({ ...d, session: '', pending: null })); navigate('/registration/new?mode=trn'); };
  const item = 'px-4 py-2.5 text-white hover:no-underline hover:bg-white/10 whitespace-nowrap';
  const service = (to: string, text: string) => <Link className="block px-4 py-2 whitespace-nowrap" to={to} onClick={() => setMenu(false)}>{text}</Link>;
  return (
    <div className="min-h-screen flex flex-col">
      <div className="bg-[#7a1fa2] text-white text-center text-[11px] py-1 px-2" data-testid="demo-banner">
        <b>DEMO / TRAINING SITE.</b> This is not the GST portal and has no link to the Government of India. Do not enter real details.
      </div>
      <header className="bg-navy text-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center gap-4">
          <div aria-hidden="true" className="w-11 h-11 rounded-full border-2 border-white/70 flex items-center justify-center text-[10px] font-bold">DEMO</div>
          <div className="mr-auto font-head"><div className="text-[22px] leading-tight">Goods and Services Tax</div><div className="text-[13px]">Registration practice portal (demo)</div></div>
          {session ? <button type="button" className="text-[11px]" onClick={logout}>Logout</button> : (
            <div className="flex gap-2">
              <Link className="btn rounded font-bold hover:no-underline" to="/registration/new">Register</Link>
              <Link className="btn rounded font-bold hover:no-underline" to="/registration/multi-state">Multi-State Registration</Link>
            </div>
          )}
        </div>
      </header>
      <nav className="bg-primary" aria-label="Main">
        <div className="max-w-6xl mx-auto flex flex-wrap relative">
          <NavLink className={({ isActive }) => `${item} ${isActive ? '!bg-teal !text-ink' : ''}`} to={session ? '/dashboard' : '/'} end>{session ? 'Dashboard' : 'Home'}</NavLink>
          <div onMouseLeave={() => setMenu(false)}>
            <button type="button" className={item} aria-expanded={menu} onClick={() => setMenu(!menu)}>Services ▾</button>
            {menu && (
              <div className="absolute z-30 bg-white shadow-lg border border-[#ccc]">
                <div className="px-4 py-2 border-b border-[#ddd]">Registration</div>
                {service('/registration/new', 'New Registration')}
                {service('/registration/multi-state', 'Multi-State Registration')}
                {service('/registration/track', 'Track Application Status')}
              </div>
            )}
          </div>
          {['GST Law', 'Downloads', 'Search Taxpayer', 'Help and Taxpayer Facilities', 'e-Invoice', 'News and Updates'].map((x) => <span key={x} className={`${item} opacity-70`} title="Not part of the demo">{x}</span>)}
          <Link className={`${item} ml-auto`} to="/demo/inbox">Demo Inbox</Link>
        </div>
      </nav>
      <main className="max-w-6xl w-full mx-auto px-4 py-2 flex-1">
        {crumbs && (
          <div className="flex justify-between py-1.5">
            <div>{crumbs.map(([text, to], i) => <span key={text}>{i > 0 && <span className="mx-1 text-[#999]">›</span>}{to ? <Link to={to}>{text}</Link> : text}</span>)}</div>
            <span>English</span>
          </div>
        )}
        {bare ? children : <div className="bg-white p-4 min-h-80">{children}</div>}
      </main>
      <footer className="bg-navy text-white/80 text-center text-[11px] p-3 mt-6">Practice site for software testing. All data is invented and stays in this browser.</footer>
    </div>
  );
}
