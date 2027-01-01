import { MessageCircle, Phone, Plus } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { expiryText, formatDay, stageOf } from '../../src/lib/policies.js';
import { formatDate } from './lib/leads';
import { moneyOf, rupees } from './lib/money';
import { mostUrgent, stateOf } from './lib/policyState';
import { titleOf } from './lib/titles';
import { useFilters } from './lib/useFilters';

const Policy = ({ policy, person, search }) => {
  const { id, product, holder, about, insurer, number, expires, premium } = policy;
  const { status, tone } = stateOf(policy);
  const { pending } = moneyOf(policy);
  return (
    <li>
      <Link className="paper" to={{ pathname: `/policies/${id}`, search }}>
        <span className="paper-top"><strong>{product || titleOf(policy)}</strong>{status && <b className={`status status-${tone}`}>{status}</b>}</span>
        {(about || holder !== person.name) && <span>{[about, holder !== person.name && holder].filter(Boolean).join(', ')}</span>}
        <span className="muted">{[insurer, number].filter(Boolean).join(', ')}</span>
        <span className="paper-end"><span>{expires ? `Ends ${formatDay(expires)}` : expiryText(policy)}</span>{pending > 0 ? <b className="problem">{rupees(pending)} to collect</b> : premium && <span className="muted">Premium {premium}</span>}</span>
      </Link>
    </li>
  );
};

const Linked = ({ title, items }) => items.length > 0 && (
  <section>
    <h3>{title}</h3>
    <ul className="steps">{items.map(({ id, to, name, text, time }) => <li key={id}><div><Link to={to}><strong>{name}</strong></Link>{text && <p>{text}</p>}</div><time>{time}</time></li>)}</ul>
  </section>
);

const loginText = (account) => {
  if (!account) return 'No website login yet';
  return { linked: 'Has a website login', waiting: 'Asked for a website login', refused: 'Website login not approved' }[account.status];
};

/** Everything the office has of one customer. */
const Person = ({ person }) => {
  const { claims, enquiries, support, accounts, hidden } = useOutletContext();
  const [, , search] = useFilters();
  const { name, mobile, email, policies } = person;
  const isTheirs = (item) => mobile && item.mobile === mobile;
  const account = person.account ?? accounts?.find(isTheirs);
  const shown = policies.filter(({ id }) => !hidden.has(id));
  const putAway = policies.filter(({ id }) => hidden.has(id));
  const pending = policies.reduce((sum, policy) => sum + (moneyOf(policy).pending || 0), 0);
  const leads = (items, path) => (items ?? []).filter(isTheirs).map((lead) => ({ id: lead.id, to: `${path}/${lead.id}`, name: lead.product || 'Message', text: lead.status, time: formatDate(lead.createdAt) }));
  const list = (items) => <ul className="their-papers">{items.map((policy) => <Policy key={policy.id} policy={policy} person={person} search={search} />)}</ul>;

  return (
    <div className="record">
      <div className="person-top">
        <div>
          <h2>{name}</h2>
          <p className="muted">{email && `${email}, `}{account ? <Link to={`/customers/${account.id}`}>{loginText(account)}</Link> : loginText()}</p>
        </div>
        <dl className="totals">
          <div><dt>Next renewal</dt><dd>{expiryText(mostUrgent(policies))}</dd></div>
          {pending > 0 && <div><dt>To collect</dt><dd>{rupees(pending)}</dd></div>}
        </dl>
      </div>
      {mobile && (
        <div className="row">
          <a className="button" href={`tel:+91${mobile}`}><Phone size={18} aria-hidden="true" />{mobile}</a>
          <a className="button button-plain" href={`https://wa.me/91${mobile}?text=${encodeURIComponent(`Hello ${name}, `)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" />WhatsApp</a>
        </div>
      )}

      <div className="section-top">
        <h3>{shown.length === 1 ? '1 policy' : `${shown.length} policies`}</h3>
        <Link className="link" to={{ pathname: '/policies/new', search }} state={{ holder: name, mobile, email }}><Plus size={18} aria-hidden="true" />Add a policy</Link>
      </div>
      {shown.length > 0 && list(shown)}
      {putAway.length > 0 && <details className="put-away"><summary>Hidden policies ({putAway.length})</summary>{list(putAway)}</details>}
      <div className="linked">
        <Linked title="Claims" items={(claims ?? []).filter(isTheirs).map((claim) => ({ id: claim.id, to: `/claims/${claim.id}`, name: claim.title, text: stageOf(claim), time: formatDate(claim.updatedAt) }))} />
        <Linked title="Enquiries" items={leads(enquiries, '/enquiries')} />
        <Linked title="Support" items={leads(support, '/support')} />
      </div>
    </div>
  );
};

export default Person;
