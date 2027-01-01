import { useEffect, useState } from 'react';
import { CarFront, ExternalLink, FileText, Inbox, LayoutDashboard, LifeBuoy, LogOut, PanelsTopLeft, Users } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { normaliseAccount, normaliseClaim, normalisePolicy } from '../../src/lib/policies.js';
import { newestFirst, normaliseLead } from './lib/leads';
import { SITE } from './lib/site';
import { store } from './lib/store';

const Shell = () => {
  const [leads, setLeads] = useState(null);
  const [policies, setPolicies] = useState(null);
  const [claims, setClaims] = useState(null);
  const [accounts, setAccounts] = useState(null);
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
  useEffect(() => store.watchAccounts(
    (items) => { setAccounts(items.map(normaliseAccount).sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0))); setFailed((now) => ({ ...now, accounts: false })); },
    (error) => { console.error('Customer accounts could not be loaded:', error); setFailed((now) => ({ ...now, accounts: true })); },
  ), []);
  useEffect(() => store.watchContent(
    (entries) => { setSaved(entries); setFailed((now) => ({ ...now, content: false })); },
    (error) => { console.error('Website texts could not be loaded:', error); setFailed((now) => ({ ...now, content: true })); },
  ), []);

  const newCount = leads?.filter(({ status }) => status === 'New').length ?? 0;
  const waitingCount = policies?.filter(({ status }) => status === 'waiting').length ?? 0;
  const accountCount = accounts?.filter(({ status }) => status === 'waiting').length ?? 0;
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
          <NavLink to="/customers"><Users size={18} aria-hidden="true" />Customers{accountCount > 0 && <span className="count" aria-label={`${accountCount} to check`}>{accountCount}</span>}</NavLink>
          <NavLink to="/vehicles"><CarFront size={18} aria-hidden="true" />Vehicles</NavLink>
          <NavLink to="/website"><PanelsTopLeft size={18} aria-hidden="true" />Website</NavLink>
        </nav>
        <div className="side-end">
          <a href={SITE} target="_blank" rel="noreferrer"><ExternalLink size={18} aria-hidden="true" />Open website</a>
          <button type="button" onClick={store.signOut}><LogOut size={18} aria-hidden="true" />Sign out</button>
        </div>
      </aside>
      <main className="page">
        {failed.leads && <p className="notice" role="alert">Enquiries could not be loaded. Check your internet and reload the page.</p>}
        {(failed.policies || failed.claims || failed.accounts) && <p className="notice" role="alert">Policies, claims and customers could not be loaded. Check your internet and reload the page.</p>}
        <Outlet context={{ leads, policies, claims, accounts, saved, contentFailed: Boolean(failed.content) }} />
      </main>
    </div>
  );
};

export default Shell;
