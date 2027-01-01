import { MessageCircle, Phone, Plus } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { expiryText, formatDay, stageOf } from '../../src/lib/policies.js';
import { formatDate } from './lib/leads';
import { moneyOf, rupees } from './lib/money';
import { mostUrgent, stateOf } from './lib/policyState';
import { titleOf } from './lib/titles';
import { useFilters } from './lib/useFilters';

const Policy = ({ policy, person, search }) => {
  const { id, product, holder, about, insurer, number, starts, expires, premium, agentMobile } = policy;
  const { status, tone } = stateOf(policy);
  const { pending } = moneyOf(policy);
  const facts = [
    ['Name', holder !== person.name && holder], ['For', about], ['Insurer', insurer], ['Policy number', number],
    ['Starts on', formatDay(starts)], ['Ends on', formatDay(expires)], ['Premium', premium], ['Still to receive', pending > 0 && rupees(pending)], ['Agent', agentMobile],
  ].filter(([, value]) => value);
  return (
    <li>
      <Link className="paper" to={{ pathname: `/policies/${id}`, search }}>
        <span className="list-line"><strong>{product || titleOf(policy)}</strong>{status && <b className={`status status-${tone}`}>{status}</b>}</span>
        <span className="muted">{expiryText(policy)}</span>
        <dl>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      </Link>
    </li>
  );
};

const More = ({ title, items }) => items.length > 0 && (
  <>
    <h3>{title}</h3>
    <ul className="steps">{items.map(({ id, to, name, text, time }) => <li key={id}><div><Link to={to}><strong>{name}</strong></Link>{text && <p>{text}</p>}</div><time>{time}</time></li>)}</ul>
  </>
);

/** Everything the office has of one customer. */
const Person = ({ person }) => {
  const { claims, enquiries, support, hidden } = useOutletContext();
  const [, , search] = useFilters();
  const { name, mobile, email, account, policies } = person;
  const isTheirs = (item) => mobile && item.mobile === mobile;
  const shown = policies.filter(({ id }) => !hidden.has(id));
  const putAway = policies.filter(({ id }) => hidden.has(id));
  const pending = policies.reduce((sum, policy) => sum + (moneyOf(policy).pending || 0), 0);
  const leads = (items, path) => (items ?? []).filter(isTheirs).map((lead) => ({ id: lead.id, to: `${path}/${lead.id}`, name: lead.product || 'Message', text: lead.status, time: formatDate(lead.createdAt) }));
  const list = (items) => <ul className="their-papers">{items.map((policy) => <Policy key={policy.id} policy={policy} person={person} search={search} />)}</ul>;

  return (
    <div className="record">
      <h2>{name}</h2>
      <p className="muted">{[email, account ? 'Has an account on the website' : 'No account on the website yet'].filter(Boolean).join('. ')}</p>
      <div className="row">
        {mobile && <a className="button button-plain" href={`tel:+91${mobile}`}><Phone size={18} aria-hidden="true" />{mobile}</a>}
        {mobile && <a className="button button-plain" href={`https://wa.me/91${mobile}?text=${encodeURIComponent(`Hello ${name}, `)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden="true" />WhatsApp</a>}
        <Link className="button" to={{ pathname: '/policies/new', search }} state={{ holder: name, mobile, email }}><Plus size={18} aria-hidden="true" />Add policy</Link>
      </div>
      <dl className="totals">
        <div><dt>{policies.length === 1 ? 'Policy' : 'Policies'}</dt><dd>{policies.length}</dd></div>
        <div><dt>First to look at</dt><dd>{expiryText(mostUrgent(policies))}</dd></div>
        {pending > 0 && <div><dt>Still to receive</dt><dd>{rupees(pending)}</dd></div>}
      </dl>

      {shown.length > 0 && <><h3>Policies</h3>{list(shown)}</>}
      {putAway.length > 0 && <details className="put-away"><summary>Hidden policies ({putAway.length})</summary>{list(putAway)}</details>}
      <More title="Claims" items={(claims ?? []).filter(isTheirs).map((claim) => ({ id: claim.id, to: `/claims/${claim.id}`, name: claim.title, text: stageOf(claim), time: formatDate(claim.updatedAt) }))} />
      <More title="Enquiries" items={leads(enquiries, '/enquiries')} />
      <More title="Support" items={leads(support, '/support')} />
    </div>
  );
};

export default Person;
