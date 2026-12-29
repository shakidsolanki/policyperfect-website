import { useEffect, useState } from 'react';
import { ExternalLink, Inbox, LayoutDashboard, LogOut, PanelsTopLeft } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { newestFirst, normaliseLead } from './lib/leads';
import { SITE } from './lib/site';
import { store } from './lib/store';

const Shell = () => {
  const [leads, setLeads] = useState(null);
  const [saved, setSaved] = useState(null);
  const [failed, setFailed] = useState({});

  useEffect(() => store.watchLeads(
    (items) => { setLeads(items.map(normaliseLead).sort(newestFirst)); setFailed((now) => ({ ...now, leads: false })); },
    (error) => { console.error('Enquiries could not be loaded:', error); setFailed((now) => ({ ...now, leads: true })); },
  ), []);
  useEffect(() => store.watchContent(
    (entries) => { setSaved(entries); setFailed((now) => ({ ...now, content: false })); },
    (error) => { console.error('Website texts could not be loaded:', error); setFailed((now) => ({ ...now, content: true })); },
  ), []);

  const newCount = leads?.filter(({ status }) => status === 'New').length ?? 0;
  useEffect(() => { document.title = `${newCount ? `(${newCount}) ` : ''}Policy Perfect admin`; }, [newCount]);

  return (
    <div className="shell">
      <aside className="side">
        <img src="/logo.png" alt="Policy Perfect Insurance" width="164" />
        <nav aria-label="Main">
          <NavLink to="/" end><LayoutDashboard size={18} aria-hidden="true" />Overview</NavLink>
          <NavLink to="/enquiries"><Inbox size={18} aria-hidden="true" />Enquiries{newCount > 0 && <span className="count" aria-label={`${newCount} new`}>{newCount}</span>}</NavLink>
          <NavLink to="/website"><PanelsTopLeft size={18} aria-hidden="true" />Website</NavLink>
        </nav>
        <div className="side-end">
          <a href={SITE} target="_blank" rel="noreferrer"><ExternalLink size={18} aria-hidden="true" />Open website</a>
          <button type="button" onClick={store.signOut}><LogOut size={18} aria-hidden="true" />Sign out</button>
        </div>
      </aside>
      <main className="page">
        {failed.leads && <p className="notice" role="alert">Enquiries could not be loaded. Check your internet and reload the page.</p>}
        <Outlet context={{ leads, saved, contentFailed: Boolean(failed.content) }} />
      </main>
    </div>
  );
};

export default Shell;
