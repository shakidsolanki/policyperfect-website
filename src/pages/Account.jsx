import { Suspense, lazy, useEffect, useState } from 'react';
import SignIn from '../account/SignIn';
import PageHead from '../components/PageHead';
import { Rich } from '../components/Rich';
import SEO from '../components/SEO';
import { pages } from '../data/pages';

const Papers = lazy(() => import('../account/Papers'));

const text = pages.account;
const RELOADED = 'pp-account-reloaded';

/**
 * Google's robot check needs a looser security policy, which only this page is built with.
 * Someone who came here from another page of the site still has the strict one, so the page is
 * loaded again. That happens once, in case the page was served without its own policy.
 */
const hasOwnPolicy = () => {
  const policy = document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content;
  if (!policy || policy.includes('gstatic')) {
    sessionStorage.removeItem(RELOADED);
    return true;
  }
  if (sessionStorage.getItem(RELOADED)) return true;
  sessionStorage.setItem(RELOADED, '1');
  window.location.reload();
  return false;
};

/** The number that is signed in, null when nobody is, undefined until that is known. */
const useAccount = (on) => {
  const [mobile, setMobile] = useState(undefined);
  useEffect(() => {
    if (!on || !hasOwnPolicy()) return undefined;
    let stop = null;
    let wanted = true;
    import('../account/accountStore')
      .then(({ watchAccount }) => { if (wanted) stop = watchAccount(setMobile); })
      .catch((error) => { console.error('The account could not be started:', error); setMobile(null); });
    return () => { wanted = false; stop?.(); };
  }, [on]);
  return mobile;
};

const Account = () => {
  const mobile = useAccount(text.on);
  if (!text.on) {
    return (
      <>
        <SEO title={text.seoTitle} description={text.seoDescription} noindex />
        <PageHead title={text.title}><p><Rich>{text.closed}</Rich></p></PageHead>
      </>
    );
  }
  return (
    <>
      <SEO title={text.seoTitle} description={text.seoDescription} faq={text.faq} />
      <PageHead title={text.title} form={mobile ? undefined : <SignIn />}><p><Rich>{mobile ? text.introSignedIn : text.intro}</Rich></p></PageHead>
      {mobile && <div className="wrap"><Suspense fallback={<p role="status">Loading your papers</p>}><Papers key={mobile} mobile={mobile} /></Suspense></div>}
      <section className="wrap article article-single">
        <h2>{text.faqTitle}</h2>
        <div className="faq">{text.faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </section>
    </>
  );
};

export default Account;
