import { Phone } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { expiryText, isClosed, isDue, nextFirst } from '../../src/lib/policies.js';
import { TYPES, monthStart, perDay, timeSince } from './lib/leads';

const DAYS = 14;
const WAITING_SHOWN = 6;

const change = (now, before) => {
  if (now === before) return `Same as last month`;
  return `${Math.abs(now - before)} ${now > before ? 'more' : 'fewer'} than last month`;
};

const Overview = () => {
  const { leads, policies, claims, accounts } = useOutletContext();
  if (!leads) return <p className="empty" role="status">Loading enquiries</p>;

  const toCheck = policies?.filter(({ status }) => status === 'waiting').length ?? 0;
  const newAccounts = accounts?.filter(({ status }) => status === 'waiting').length ?? 0;
  const due = (policies ?? []).filter((policy) => policy.status === 'active' && isDue(policy)).sort(nextFirst);
  const openClaims = claims?.filter((claim) => !isClosed(claim)).length ?? 0;
  const waiting = leads.filter(({ status }) => status === 'New');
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
      <header className="page-top"><h1>{today.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</h1></header>

      <div className="overview">
        <section className="card waiting">
          <div className="card-top"><h2>{waiting.length ? `${waiting.length} waiting for a call` : 'Nobody is waiting for a call'}</h2>{waiting.length > 0 && <Link to="/enquiries?status=New">See all</Link>}</div>
          {waiting.length === 0 && <p className="empty">New enquiries from the website appear here.</p>}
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

        <section className="card figures" aria-label="This month">
          <dl>
            <div><dt>Enquiries this month</dt><dd>{inMonth.length}<span>{change(inMonth.length, before.length)}</span></dd></div>
            <div><dt>Policies won this month</dt><dd>{won(inMonth)}<span>{change(won(inMonth), won(before))}</span></dd></div>
            <div><dt>Quote given, no answer yet</dt><dd>{quoted}<span><Link to="/enquiries?status=Quoted">Call them again</Link></span></dd></div>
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

        <section className="card waiting">
          <div className="card-top"><h2>{due.length ? `${due.length} renewals in 60 days` : 'No renewals in 60 days'}</h2>{due.length > 0 && <Link to="/policies?show=Due+in+60+days">See all</Link>}</div>
          <ul>
            {due.slice(0, WAITING_SHOWN).map((policy) => (
              <li key={policy.id}>
                <Link to={`/policies/${policy.id}`}><strong>{policy.holder}</strong><span>{[policy.product, policy.about].filter(Boolean).join(', ')}</span></Link>
                <span className="wait">{expiryText(policy)}</span>
                <a className="call" href={`tel:+91${policy.mobile}`} aria-label={`Call ${policy.holder}`}><Phone size={16} aria-hidden="true" /><span>{policy.mobile}</span></a>
              </li>
            ))}
          </ul>
          <p className="card-links"><Link to="/policies?show=To+check">{toCheck} {toCheck === 1 ? 'policy' : 'policies'} to check</Link><Link to="/customers?show=To+check">{newAccounts} {newAccounts === 1 ? 'customer' : 'customers'} to check</Link><Link to="/claims">{openClaims} open {openClaims === 1 ? 'claim' : 'claims'}</Link></p>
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
