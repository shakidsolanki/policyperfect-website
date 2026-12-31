import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { ACCOUNT } from './lib/accountLinks';
import { applyContent } from './data/content';
import { legalPages } from './data/legal';
import { oldPaths, shownProducts } from './data/products';
import { site } from './data/site';
import { fetchSaved, parseContent } from './lib/liveContent';
import { builtHead, headTags } from './lib/seo';

export { ACCOUNT as accountPath, fetchSaved, headTags, oldPaths, site };

/** Puts the texts saved in the admin panel into the pages before they are written. */
export const putSavedContent = (text) => applyContent(parseContent(text));

/** Pages for search engines, then pages that are left out of the sitemap. */
export const listPages = () => {
  const products = shownProducts().map(({ slug }) => `/${slug}`);
  return {
    main: ['/', ...products, '/all-insurance', '/get-quote', '/policy-renewal', '/claim-assistance', '/insurance-rules', '/about-us', '/motor-insurance-ahmedabad', '/contact-us', ...Object.keys(legalPages).map((slug) => `/${slug}`)],
    // The account is written even while it is off, so it works as soon as it is switched on.
    others: [...products.map((path) => `/get-quote${path}`), ACCOUNT],
  };
};

export const renderPage = (path) => {
  builtHead.current = null;
  const html = renderToString(
    <StrictMode>
      <StaticRouter location={path}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
  if (!builtHead.current) throw new Error(`Missing metadata on ${path}`);
  return { html, head: builtHead.current };
};
