import { Suspense, lazy, useEffect, useState } from 'react';
import SignIn, { Details } from '../account/SignIn';
import PageHead from '../components/PageHead';
import { Rich } from '../components/Rich';
import SEO from '../components/SEO';
import { pages } from '../data/pages';
import { whatsappLink } from '../data/site';
import { fill } from '../lib/fill';
import { withoutCountryCode } from '../lib/policies';
import { getAccountReady, rememberSignIn, useSignedIn } from '../lib/signedIn';

const Papers = lazy(() => import('../account/Papers'));

const text = pages.account;

/** Who is signed in: { email, account }, null when nobody is, undefined until that is known. */
const useSession = (on) => {
  const [session, setSession] = useState(undefined);
  useEffect(() => {
    if (!on) return undefined;
    let stop = null;
    let wanted = true;
    const show = (found) => {
      rememberSignIn(Boolean(found));
      setSession(found);
    };
    getAccountReady();
    import('../account/accountStore')
      .then(({ watchAccount }) => { if (wanted) stop = watchAccount(show); })
      .catch((error) => { console.error('The account could not be started:', error); setSession(null); });
    return () => { wanted = false; stop?.(); };
  }, [on]);
  return [session, setSession];
};

const signOut = () => import('../account/accountStore').then(({ leave }) => leave());

/** Signed in, but the papers are not open: the number is still being checked or was refused. */
const Waiting = ({ session: { email, account, error } }) => {
  const mobile = withoutCountryCode(account?.mobile);
  const isWaiting = account?.status === 'waiting';
  return (
    <div className="form" role="status">
      <h2>{error ? pages.forms.notLoaded : isWaiting ? text.checking : text.refused}</h2>
      <p className="form-note"><Rich>{error ? text.loadError : fill(isWaiting ? text.checkingText : text.refusedText, { mobile })}</Rich></p>
      {isWaiting && <p className="form-note"><a className="button" href={whatsappLink(fill(text.checkingMessage, { yourEmail: email }))} target="_blank" rel="noreferrer">{text.checkingButton}</a></p>}
      <p className="form-links"><span>{email}</span><button type="button" onClick={signOut}>{text.signOut}</button></p>
    </div>
  );
};

const Account = () => {
  const [session, setSession] = useSession(text.on);
  const signedInBefore = useSignedIn();
  if (!text.on) {
    return (
      <>
        <SEO title={text.seoTitle} description={text.seoDescription} noindex />
        <PageHead title={text.title}><p><Rich>{text.closed}</Rich></p></PageHead>
      </>
    );
  }
  const isOpen = session?.account?.status === 'linked';
  const panel = () => {
    if (isOpen) return undefined;
    if (session === undefined && signedInBefore) return <div className="form form-opening" role="status"><h2>{text.opening}</h2></div>;
    if (!session) return <SignIn />;
    return session.account || session.error ? <Waiting session={session} /> : <Details onSaved={setSession} />;
  };
  return (
    <>
      <SEO title={text.seoTitle} description={text.seoDescription} faq={text.faq} />
      <PageHead title={text.title} form={panel()}><p><Rich>{isOpen ? text.introSignedIn : text.intro}</Rich></p></PageHead>
      {isOpen && <div className="wrap"><Suspense fallback={<p role="status">Loading your papers</p>}><Papers key={session.email} account={session.account} /></Suspense></div>}
      <section className="wrap article article-single">
        <h2>{text.faqTitle}</h2>
        <div className="faq">{text.faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </section>
    </>
  );
};

export default Account;
