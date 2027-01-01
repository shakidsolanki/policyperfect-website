import { useEffect, useMemo, useState } from 'react';
import { CarFront, ExternalLink, FileText, Headset, Inbox, LayoutDashboard, LifeBuoy, LogOut, Menu, PanelsTopLeft, Settings, Trash2, Users } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { normaliseAccount, normaliseClaim, normalisePolicy, withRenewed } from '../../src/lib/policies.js';
import { newestFirst, normaliseLead } from './lib/leads';
import { remember, remembered } from './lib/remember';
import { SITE } from './lib/site';
import { store } from './lib/store';

const MENU_SMALL = 'menu-small';
const AT_THE_BOTTOM = 5;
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
  const [open, setOpen] = useState(false);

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
    ['/customers', Users, 'Logins', countOf(office.accounts, 'waiting'), 'to approve'],
    ['/vehicles', CarFront, 'Vehicles'],
    ['/website', PanelsTopLeft, 'Website'],
    ['/settings', Settings, 'Settings'],
    ['/deleted', Trash2, 'Deleted'],
  ];
  const switchMenu = () => {
    remember(MENU_SMALL, !small);
    setSmall(!small);
  };

  // On a phone the menu lies over the page. It goes away with a tap beside it, with Escape, or after choosing.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const linkTo = ([to, Icon, label, count, what]) => (
    <NavLink key={to} to={to} end={to === '/'} title={small ? label : undefined}><Icon size={18} aria-hidden="true" /><span>{label}</span>{count > 0 && <b className="count" aria-label={`${count} ${what}`}>{count}</b>}</NavLink>
  );

  return (
    <div className={['shell', small && 'shell-small', open && 'shell-open'].filter(Boolean).join(' ')}>
      <header className="phone-top">
        <button type="button" className="icon-button" aria-label="Open the menu" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={22} /></button>
        <img src="/logo.svg" alt="Policy Perfect Insurance" width="140" />
      </header>
      {open && <div className="side-shade" onClick={() => setOpen(false)} />}
      <aside className="side">
        <div className="side-top">
          <button type="button" className="icon-button side-switch" aria-label={small ? 'Open the menu' : 'Close the menu'} aria-expanded={!small} onClick={switchMenu}><Menu size={20} /></button>
          <button type="button" className="icon-button side-close" aria-label="Close the menu" onClick={() => setOpen(false)}><Menu size={22} /></button>
          <img src="/logo.svg" alt="Policy Perfect Insurance" width="150" />
        </div>
        <nav aria-label="Menu" onClick={() => setOpen(false)}>{links.map(linkTo)}</nav>
        <div className="side-end">
          <a href={SITE} target="_blank" rel="noreferrer" title={small ? 'Open website' : undefined}><ExternalLink size={18} aria-hidden="true" /><span>Open website</span></a>
          <button type="button" title={small ? 'Sign out' : undefined} onClick={store.signOut}><LogOut size={18} aria-hidden="true" /><span>Sign out</span></button>
        </div>
      </aside>
      <main className="page">
        {failed.leads && <p className="notice" role="alert">Couldn't load enquiries. Check your internet and reload.</p>}
        {(failed.policies || failed.claims || failed.accounts) && <p className="notice" role="alert">Couldn't load policies, claims or logins. Check your internet and reload.</p>}
        {(failed.money || failed.hidden) && <p className="notice" role="alert">Couldn't load payments and hidden items. Check your internet and reload.</p>}
        <Outlet context={office} />
      </main>
      <nav className="phone-nav" aria-label="Most used">{links.slice(0, AT_THE_BOTTOM).map(linkTo)}</nav>
    </div>
  );
};

export default Shell;
