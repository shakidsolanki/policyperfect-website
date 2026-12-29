import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { isClosed, stageOf } from '../../src/lib/policies.js';
import ClaimForm from './ClaimForm';
import { formatDate } from './lib/leads';
import { store } from './lib/store';

const TABS = { Open: (claim) => !isClosed(claim), Closed: isClosed, All: () => true };

const Claims = () => {
  const { claims, policies } = useOutletContext();
  const { openId } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [error, setError] = useState('');

  const tab = TABS[params.get('show')] ? params.get('show') : 'Open';
  const search = params.get('search') ?? '';
  const filter = (key, value) => setParams((now) => { if (value) now.set(key, value); else now.delete(key); return now; }, { replace: true });
  const go = (id) => navigate({ pathname: id ? `/claims/${id}` : '/claims', search: params.toString() });

  const words = search.trim().toLowerCase();
  const found = (claims ?? []).filter((claim) => !words || [claim.holder, claim.mobile, claim.title, claim.insurer, claim.claimNumber, claim.policyNumber].join(' ').toLowerCase().includes(words));
  const visible = found.filter(TABS[tab]);
  const open = claims?.find(({ id }) => id === openId);

  const remove = async (claim) => {
    if (!window.confirm(`Delete the claim of ${claim.holder}? This cannot be undone.`)) return;
    try {
      await store.deleteClaim(claim.id);
      go();
    } catch (failure) {
      console.error('Claim was not deleted:', failure);
      setError('The claim was not deleted. Try again.');
    }
  };

  return (
    <>
      <header className="page-top">
        <h1>Claims</h1>
        <button type="button" className="button" onClick={() => go('new')}><Plus size={18} aria-hidden="true" />Add claim</button>
      </header>
      {error && <p role="alert" className="notice">{error}</p>}

      <div className={openId ? 'card leads leads-open' : 'card leads'}>
        <section className="list" aria-label="List of claims">
          <div className="tabs">
            {Object.entries(TABS).map(([name, has]) => <button type="button" key={name} aria-pressed={tab === name} onClick={() => filter('show', name === 'Open' ? '' : name)}>{name} <span>{found.filter(has).length}</span></button>)}
          </div>
          <div className="filters"><input type="search" placeholder="Name, number or claim number" aria-label="Search claims" value={search} onChange={(event) => filter('search', event.target.value)} /></div>
          {!claims && <p className="empty" role="status">Loading claims</p>}
          {claims && !visible.length && <p className="empty">{claims.length ? 'Nothing matches.' : 'No claims yet. Add one, and the customer can follow it with their mobile number.'}</p>}
          <ul>
            {visible.map((claim) => (
              <li key={claim.id}>
                <button type="button" aria-current={claim.id === openId} onClick={() => go(claim.id)}>
                  <strong>{claim.holder}</strong><time>{formatDate(claim.updatedAt)}</time>
                  <span>{claim.title}</span><span className={isClosed(claim) ? 'status' : 'status status-New'}>{stageOf(claim)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="detail" aria-label="Claim">
          {openId === 'new' && <ClaimForm key="new" policies={policies ?? []} onClose={() => go()} onSaved={go} />}
          {open && <ClaimForm key={open.id} claim={open} policies={policies ?? []} onClose={() => go()} onSaved={go} onDelete={() => remove(open)} />}
          {!open && openId !== 'new' && <p className="empty">Choose a claim, or add a new one.</p>}
        </section>
      </div>
    </>
  );
};

export default Claims;
