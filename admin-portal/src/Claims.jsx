import { Plus } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { isClosed, stageOf } from '../../src/lib/policies.js';
import ClaimForm from './ClaimForm';
import Records from './Records';
import { formatDate } from './lib/leads';

const TABS = { Open: (claim) => !isClosed(claim), Closed: isClosed, All: () => true };
const TONES = { Paid: 'good', Rejected: 'bad' };

const Claims = () => {
  const { claims, policies } = useOutletContext();
  return (
    <Records
      title="Claims"
      noun="claim"
      many="claims"
      path="/claims"
      tabs={TABS}
      items={claims}
      placeholder="Name, number or claim number"
      emptyText="No claims yet. When you add one, your customer can follow it on the website."
      searchIn={(claim) => [claim.holder, claim.mobile, claim.title, claim.insurer, claim.claimNumber, claim.policyNumber]}
      row={(claim) => ({ name: claim.holder, mobile: claim.mobile, time: formatDate(claim.updatedAt), line: claim.title, status: stageOf(claim), tone: TONES[stageOf(claim)] ?? 'busy' })}
      actOn={(claim) => ({ kind: 'claims', ids: [claim.id], name: claim.holder, question: `Delete this claim of ${claim.holder}?`, note: `${claim.title}. The customer won't see it any more.` })}
      buttons={(visible, go) => <button type="button" className="button" onClick={() => go('new')}><Plus size={18} aria-hidden="true" />Add claim</button>}
    >
      {(claim, go) => <ClaimForm key={claim?.id ?? 'new'} claim={claim} policies={policies ?? []} onSaved={go} />}
    </Records>
  );
};

export default Claims;
