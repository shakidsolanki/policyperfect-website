import { useEffect, useMemo, useState } from 'react';
import { CarFront, ExternalLink, FileText, Headset, Inbox, LayoutDashboard, LifeBuoy, LogOut, PanelLeftClose, PanelLeftOpen, PanelsTopLeft, Settings, Users } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { normaliseAccount, normaliseClaim, normalisePolicy, withRenewed } from '../../src/lib/policies.js';
import { newestFirst, normaliseLead } from './lib/leads';
import { remember, remembered } from './lib/remember';
import { SITE } from './lib/site';
import { store } from './lib/store';

const MENU_SMALL = 'menu-small';
const latestFirst = (key) => (a, b) => (b[key]?.getTime() ?? 0) - (a[key]?.getTime() ?? 0);

/** What is loaded and kept up to date for every page: [name, start watching, prepare]. */
const SOURCES = {
  leads: [store.watchLeads, (items) => items.map(normaliseLead).sort(newestFirst)],
  policies: [store.watchPolicies, (items) => withRenewed(items.map(normalisePolicy))],
  money: [store.watchMoney, (items) => Object.fromEntries(items.map((item) => [item.id, item]))],
  claims: [store.watchClaims, (items) => items.map(normaliseClaim).sort(latestFirst('updatedAt'))],
  accounts: [store.watchAccounts, (items) => items.map(normaliseAccount).sort(latestFirst('createdAt'))],
  hidden: [store.watchHidden, (ids) => new Set(ids)],
  saved: [store.watchContent, (entries) => entries],
};

const useOfficeData = () => {
  const [data, setData] = useState({});
  const [failed, setFailed] = useState({});
  useEffect(() => {
    const stops = Object.entries(SOURCES).map(([name, [watch, prepare]]) => watch(
      (found) => { setData((now) => ({ ...now, [name]: prepare(found) })); setFailed((now) => ({ ...now, [name]: false })); },
      (error) => { console.error(`Could not load ${name}:`, error); setFailed((now) => ({ ...now, [name]: true })); },
    ));
    return () => stops.forEach((stop) => stop());
  }, []);
  return [data, failed];
};

const Shell = () => {
  const [data, failed] = useOfficeData();
  const [small, setSmall] = useState(() => remembered(MENU_SMALL));

  const office = useMemo(() => {
    const { leads, policies, money, claims, accounts, saved = null } = data;
    const hidden = data.hidden ?? new Set();
    // Lists wait until it is known what is hidden, so that hidden records do not flash up.
    const isReady = Boolean(data.hidden || failed.hidden);
    const list = (items) => (isReady && items) || null;
    return {
      enquiries: list(leads?.filter(({ type }) => type !== 'support')),
      support: list(leads?.filter(({ type }) => type === 'support')),
      policies: list(policies?.map((policy) => ({ ...policy, money: money?.[policy.id] }))),
      claims: list(claims),
      accounts: list(accounts),
      hidden,
      saved,
      contentFailed: Boolean(failed.saved),
    };
  }, [data, failed]);

  const countOf = (items, status) => items?.filter((item) => item.status === status && !office.hidden.has(item.id)).length ?? 0;
  const newEnquiries = countOf(office.enquiries, 'New');
  const newSupport = countOf(office.support, 'New');
  const waiting = newEnquiries + newSupport;
  useEffect(() => { document.title = `${waiting ? `(${waiting}) ` : ''}Policy Perfect admin`; }, [waiting]);

  const links = [
    ['/', LayoutDashboard, 'Overview'],
    ['/enquiries', Inbox, 'Enquiries', newEnquiries, 'new'],
    ['/support', Headset, 'Support', newSupport, 'new'],
    ['/policies', FileText, 'Policies', countOf(office.policies, 'waiting'), 'to check'],
    ['/claims', LifeBuoy, 'Claims'],
    ['/customers', Users, 'Customers', countOf(office.accounts, 'waiting'), 'to check'],
    ['/vehicles', CarFront, 'Vehicles'],
    ['/website', PanelsTopLeft, 'Website'],
    ['/settings', Settings, 'Settings'],
  ];
  const switchMenu = () => {
    remember(MENU_SMALL, !small);
    setSmall(!small);
  };
  const MenuIcon = small ? PanelLeftOpen : PanelLeftClose;

  return (
    <div className={small ? 'shell shell-small' : 'shell'}>
      <aside className="side">
        <img src="/logo.png" alt="Policy Perfect Insurance" width="164" />
        <nav aria-label="Main">
          {links.map(([to, Icon, label, count, what]) => (
            <NavLink key={to} to={to} end={to === '/'} title={small ? label : undefined}><Icon size={18} aria-hidden="true" /><span>{label}</span>{count > 0 && <b className="count" aria-label={`${count} ${what}`}>{count}</b>}</NavLink>
          ))}
        </nav>
        <div className="side-end">
          <button type="button" className="side-switch" aria-pressed={small} title={small ? 'Show menu' : undefined} onClick={switchMenu}><MenuIcon size={18} aria-hidden="true" /><span>{small ? 'Show menu' : 'Hide menu'}</span></button>
          <a href={SITE} target="_blank" rel="noreferrer" title={small ? 'Open website' : undefined}><ExternalLink size={18} aria-hidden="true" /><span>Open website</span></a>
          <button type="button" title={small ? 'Sign out' : undefined} onClick={store.signOut}><LogOut size={18} aria-hidden="true" /><span>Sign out</span></button>
        </div>
      </aside>
      <main className="page">
        {failed.leads && <p className="notice" role="alert">Enquiries could not be loaded. Check your internet and reload the page.</p>}
        {(failed.policies || failed.claims || failed.accounts) && <p className="notice" role="alert">Policies, claims and customers could not be loaded. Check your internet and reload the page.</p>}
        {(failed.money || failed.hidden) && <p className="notice" role="alert">Payments and hidden records could not be loaded. Check your internet and reload the page.</p>}
        <Outlet context={office} />
      </main>
    </div>
  );
};

export default Shell;
