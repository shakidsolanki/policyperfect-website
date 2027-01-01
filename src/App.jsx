import { useEffect, useRef } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ContactBar from './components/ContactBar';
import Home from './pages/Home';
import Product from './pages/Product';
import Account from './pages/Account';
import Quote from './pages/Quote';
import Renewal from './pages/Renewal';
import Claims from './pages/Claims';
import About from './pages/About';
import Contact from './pages/Contact';
import Support from './pages/Support';
import Legal from './pages/Legal';
import Rules from './pages/Rules';
import AllInsurance from './pages/AllInsurance';
import NotFound from './pages/NotFound';
import { oldPaths, shownProducts } from './data/products';
import { legalPages } from './data/legal';
import { ACCOUNT } from './lib/accountLinks';
import { useReveal } from './lib/useReveal';

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const openedOn = useRef(pathname);
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    // Someone who scrolls while the first page is still loading stays where they are.
    else if (openedOn.current !== pathname) window.scrollTo({ top: 0, behavior: 'instant' });
    openedOn.current = null;
  }, [pathname, hash]);
  useReveal(pathname);
  return null;
};

const App = () => {
  const { pathname } = useLocation();
  return (
  <>
    <a className="skip-link" href="#main">Skip to content</a>
    <ScrollToTop />
    <Header />
    <main id="main" key={pathname}>
      <Routes>
        <Route path="/" element={<Home />} />
        {shownProducts().map((product) => (
          <Route key={product.slug} path={`/${product.slug}`} element={<Product key={product.slug} product={product} />} />
        ))}
        {Object.entries(legalPages).map(([slug, page]) => (
          <Route key={slug} path={`/${slug}`} element={<Legal page={page} />} />
        ))}
        <Route path="/get-quote" element={<Quote />} />
        <Route path="/get-quote/:slug" element={<Quote />} />
        <Route path="/insurance-rules" element={<Rules />} />
        <Route path="/all-insurance" element={<AllInsurance />} />
        <Route path="/policy-renewal" element={<Renewal />} />
        <Route path="/claim-assistance" element={<Claims />} />
        <Route path={ACCOUNT} element={<Account />} />
        <Route path="/about-us" element={<About />} />
        <Route path="/contact-us" element={<Contact />} />
        <Route path="/support" element={<Support />} />
        {Object.entries(oldPaths).map(([from, to]) => (
          <Route key={from} path={from} element={<Navigate to={to} replace />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <Footer />
    <ContactBar />
  </>
  );
};

export default App;
