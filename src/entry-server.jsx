import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { applyContent } from './data/content';
import { legalPages } from './data/legal';
import { oldPaths, shownProducts } from './data/products';
import { site } from './data/site';
import { fetchSaved, parseContent } from './lib/liveContent';
import { builtHead, headTags } from './lib/seo';

export { fetchSaved, headTags, oldPaths, site };

/** Puts the texts saved in the admin panel into the pages before they are written. */
export const putSavedContent = (text) => applyContent(parseContent(text));

/** Pages for search engines, then pages that only repeat one of those. */
export const listPages = () => {
  const products = shownProducts().map(({ slug }) => `/${slug}`);
  return {
    main: ['/', ...products, '/all-insurance', '/get-quote', '/policy-renewal', '/claim-assistance', '/insurance-rules', '/about-us', '/contact-us', ...Object.keys(legalPages).map((slug) => `/${slug}`)],
    repeats: products.map((path) => `/get-quote${path}`),
  };
};

export const renderPage = (path) => {
  const html = renderToString(
    <StrictMode>
      <StaticRouter location={path}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
  return { html, head: builtHead.current };
};
