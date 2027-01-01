import { CarFront, Phone, Plus } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { expiryText, isClosed, isDue, nextFirst } from '../../src/lib/policies.js';
import { TYPES, monthStart, perDay, timeSince } from './lib/leads';
import { titleOf } from './lib/titles';

const DAYS = 14;
const WAITING_SHOWN = 6;

const change = (now, before) => {
  if (now === before) return `Same as last month`;
  return `${Math.abs(now - before)} ${now > before ? 'more' : 'fewer'} than last month`;
};

const Overview = () => {
  const { enquiries: leads, support, policies, claims, accounts, hidden } = useOutletContext();
  if (!leads) return <p className="empty" role="status">Loading</p>;

  const shown = (items) => (items ?? []).filter(({ id }) => !hidden.has(id));
  const toCheck = shown(policies).filter(({ status }) => status === 'waiting').length;
  const newAccounts = shown(accounts).filter(({ status }) => status === 'waiting').length;
  const due = shown(policies).filter((policy) => policy.status === 'active' && isDue(policy)).sort(nextFirst);
  const openClaims = shown(claims).filter((claim) => !isClosed(claim)).length;
  const waiting = shown(leads).filter(({ status }) => status === 'New');
  const openSupport = shown(support).filter(({ status }) => status !== 'Solved').length;
  const tiles = [
    ['New enquiries', waiting.length, '/enquiries?show=New'],
    ['Need help', openSupport, '/support'],
    ['Renewals coming up', due.length, '/policies?show=Due+in+60+days'],
    ['Policies to check', toCheck, '/policies?show=To+check'],
    ['Logins to approve', newAccounts, '/customers?show=To+check'],
    ['Claims running', openClaims, '/claims'],
  ];
  const since = monthStart(0);
  const today = new Date();
  const inMonth = leads.filter(({ createdAt }) => createdAt >= since);
  // Compared with the same number of days last month, so the first week does not look like a fall.
  const sameDay = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate(), today.getHours(), today.getMinutes());
  const before = leads.filter(({ createdAt }) => createdAt && createdAt >= monthStart(1) && createdAt <= sameDay && createdAt < since);
  const won = (list) => list.filter(({ status }) => status === 'Won').length;
  const quoted = leads.filter(({ status }) => status === 'Quoted').length;
  const days = perDay(leads, DAYS);
  const most = Math.max(1, ...days.map(({ count }) => count));
  const byProduct = Object.entries(Object.groupBy(inMonth, ({ product, type }) => product || TYPES[type])).map(([name, list]) => [name, list.length]).sort((a, b) => b[1] - a[1]).slice(0, 7);

  return (
    <>
      <header className="page-top"><h1>{today.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</h1>
        <div className="page-buttons">
          <Link className="button button-plain wide-only" to="/vehicles"><CarFront size={18} aria-hidden="true" />Search vehicle</Link>
          <Link className="button button-plain" to="/claims/new"><Plus size={18} aria-hidden="true" />Add claim</Link>
          <Link className="button" to="/policies/new"><Plus size={18} aria-hidden="true" />Add policy</Link>
        </div>
      </header>

      <ul className="tiles">
        {tiles.map(([label, count, to]) => <li key={label}><Link to={to} className={count ? 'tile' : 'tile tile-none'}><b>{count}</b><span>{label}</span></Link></li>)}
      </ul>

      <div className="overview">
        <section className="card waiting">
          <div className="card-top"><h2>{waiting.length ? `${waiting.length} to call back` : 'No one to call back'}</h2>{waiting.length > 0 && <Link to="/enquiries?show=New">See all</Link>}</div>
          {waiting.length === 0 && <p className="empty">When someone fills a form on the website, you'll see them here.</p>}
          <ul>
            {waiting.slice(0, WAITING_SHOWN).map((lead) => (
              <li key={lead.id}>
                <Link to={`/enquiries/${lead.id}`}><strong>{lead.name}</strong><span>{lead.product || TYPES[lead.type]}</span></Link>
                <span className="wait">{timeSince(lead.createdAt)}</span>
                <a className="call" href={`tel:+91${lead.mobile}`} aria-label={`Call ${lead.name}`}><Phone size={16} aria-hidden="true" /><span>{lead.mobile}</span></a>
              </li>
            ))}
          </ul>
        </section>

        <section className="card waiting">
          <div className="card-top"><h2>{due.length ? due.length === 1 ? '1 renewal coming up' : `${due.length} renewals coming up` : 'No renewals coming up'}</h2>{due.length > 0 && <Link to="/policies?show=Due+in+60+days">See all</Link>}</div>
          <ul>
            {due.slice(0, WAITING_SHOWN).map((policy) => (
              <li key={policy.id}>
                <Link to={`/policies/${policy.id}`}><strong>{titleOf(policy)}</strong><span>{[policy.product, policy.about].filter(Boolean).join(', ')}</span></Link>
                <span className="wait">{expiryText(policy)}</span>
                {policy.mobile && <a className="call" href={`tel:+91${policy.mobile}`} aria-label={`Call ${titleOf(policy)}`}><Phone size={16} aria-hidden="true" /><span>{policy.mobile}</span></a>}
              </li>
            ))}
          </ul>
          {due.length === 0 && <p className="empty">Nothing ends in the next 60 days.</p>}
        </section>

        <section className="card figures" aria-label="This month">
          <dl>
            <div><dt>Enquiries this month</dt><dd>{inMonth.length}<span>{change(inMonth.length, before.length)}</span></dd></div>
            <div><dt>Won this month</dt><dd>{won(inMonth)}<span>{change(won(inMonth), won(before))}</span></dd></div>
            <div><dt>Quoted, no reply yet</dt><dd>{quoted}<span><Link to="/enquiries?show=Quoted">Follow up</Link></span></dd></div>
          </dl>
        </section>

        <section className="card">
          <h2>Enquiries in the last {DAYS} days</h2>
          <ol className="days">
            {days.map(({ date, count }, index) => (
              <li key={date.getTime()} title={`${date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}: ${count}`}>
                <span className="days-count">{count || ''}</span>
                <span className={index === DAYS - 1 ? 'days-bar days-bar-today' : 'days-bar'} style={{ height: `${(count / most) * 100}%` }} />
                <span className="days-date">{index === DAYS - 1 ? 'Today' : date.getDate()}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="card">
          <h2>What people asked about this month</h2>
          {byProduct.length === 0 && <p className="empty">No enquiries yet this month.</p>}
          <dl className="shares">
            {byProduct.map(([name, count]) => <div key={name}><dt>{name}</dt><dd><span style={{ width: `${(count / byProduct[0][1]) * 100}%` }} /><b>{count}</b></dd></div>)}
          </dl>
        </section>
      </div>
    </>
  );
};

export default Overview;
