import { useEffect, useState } from 'react';
import { ExternalLink, FileText, Inbox, LayoutDashboard, LifeBuoy, LogOut, PanelsTopLeft } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { normaliseClaim, normalisePolicy } from '../../src/lib/policies.js';
import { newestFirst, normaliseLead } from './lib/leads';
import { SITE } from './lib/site';
import { store } from './lib/store';

const Shell = () => {
  const [leads, setLeads] = useState(null);
  const [policies, setPolicies] = useState(null);
  const [claims, setClaims] = useState(null);
  const [saved, setSaved] = useState(null);
  const [failed, setFailed] = useState({});

  useEffect(() => store.watchLeads(
    (items) => { setLeads(items.map(normaliseLead).sort(newestFirst)); setFailed((now) => ({ ...now, leads: false })); },
    (error) => { console.error('Enquiries could not be loaded:', error); setFailed((now) => ({ ...now, leads: true })); },
  ), []);
  useEffect(() => store.watchPolicies(
    (items) => { setPolicies(items.map(normalisePolicy)); setFailed((now) => ({ ...now, policies: false })); },
    (error) => { console.error('Policies could not be loaded:', error); setFailed((now) => ({ ...now, policies: true })); },
  ), []);
  useEffect(() => store.watchClaims(
    (items) => { setClaims(items.map(normaliseClaim).sort((a, b) => (b.updatedAt?.getTime() ?? 0) - (a.updatedAt?.getTime() ?? 0))); setFailed((now) => ({ ...now, claims: false })); },
    (error) => { console.error('Claims could not be loaded:', error); setFailed((now) => ({ ...now, claims: true })); },
  ), []);
  useEffect(() => store.watchContent(
    (entries) => { setSaved(entries); setFailed((now) => ({ ...now, content: false })); },
    (error) => { console.error('Website texts could not be loaded:', error); setFailed((now) => ({ ...now, content: true })); },
  ), []);

  const newCount = leads?.filter(({ status }) => status === 'New').length ?? 0;
  const waitingCount = policies?.filter(({ status }) => status === 'waiting').length ?? 0;
  useEffect(() => { document.title = `${newCount ? `(${newCount}) ` : ''}Policy Perfect admin`; }, [newCount]);

  return (
    <div className="shell">
      <aside className="side">
        <img src="/logo.png" alt="Policy Perfect Insurance" width="164" />
        <nav aria-label="Main">
          <NavLink to="/" end><LayoutDashboard size={18} aria-hidden="true" />Overview</NavLink>
          <NavLink to="/enquiries"><Inbox size={18} aria-hidden="true" />Enquiries{newCount > 0 && <span className="count" aria-label={`${newCount} new`}>{newCount}</span>}</NavLink>
          <NavLink to="/policies"><FileText size={18} aria-hidden="true" />Policies{waitingCount > 0 && <span className="count" aria-label={`${waitingCount} to check`}>{waitingCount}</span>}</NavLink>
          <NavLink to="/claims"><LifeBuoy size={18} aria-hidden="true" />Claims</NavLink>
          <NavLink to="/website"><PanelsTopLeft size={18} aria-hidden="true" />Website</NavLink>
        </nav>
        <div className="side-end">
          <a href={SITE} target="_blank" rel="noreferrer"><ExternalLink size={18} aria-hidden="true" />Open website</a>
          <button type="button" onClick={store.signOut}><LogOut size={18} aria-hidden="true" />Sign out</button>
        </div>
      </aside>
      <main className="page">
        {failed.leads && <p className="notice" role="alert">Enquiries could not be loaded. Check your internet and reload the page.</p>}
        {(failed.policies || failed.claims) && <p className="notice" role="alert">Policies and claims could not be loaded. Check your internet and reload the page.</p>}
        <Outlet context={{ leads, policies, claims, saved, contentFailed: Boolean(failed.content) }} />
      </main>
    </div>
  );
};

export default Shell;
