import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '../data/site';

const setTag = (selector, tag, attributes) => {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement(tag);
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
};

const SEO = ({ title, description, noindex = false }) => {
  const { pathname } = useLocation();

  useEffect(() => {
    const url = `${site.url}${pathname}`;
    const fullTitle = pathname === '/' ? title : `${title} | Policy Perfect Insurance`;
    document.title = fullTitle;
    setTag('meta[name="description"]', 'meta', { name: 'description', content: description });
    setTag('meta[name="robots"]', 'meta', { name: 'robots', content: noindex ? 'noindex' : 'index, follow' });
    setTag('meta[property="og:title"]', 'meta', { property: 'og:title', content: fullTitle });
    setTag('meta[property="og:description"]', 'meta', { property: 'og:description', content: description });
    setTag('meta[property="og:url"]', 'meta', { property: 'og:url', content: url });
    setTag('link[rel="canonical"]', 'link', { rel: 'canonical', href: url });
  }, [title, description, noindex, pathname]);

  return null;
};

export default SEO;
