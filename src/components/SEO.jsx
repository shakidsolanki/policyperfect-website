import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { builtHead, headFor, headTags } from '../lib/seo';

const setTag = ([tag, attributes]) => {
  const [key, value] = Object.entries(attributes)[0];
  let element = document.head.querySelector(`${tag}[${key}="${value}"]`);
  if (!element) {
    element = document.createElement(tag);
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([name, content]) => element.setAttribute(name, content));
};

const setGraph = (graph) => {
  document.getElementById('page-data')?.remove();
  if (!graph) return;
  const element = document.createElement('script');
  element.id = 'page-data';
  element.type = 'application/ld+json';
  element.textContent = JSON.stringify(graph);
  document.head.appendChild(element);
};

const keepForBuild = (head) => {
  if (import.meta.env.SSR) builtHead.current = head;
};

/** Title, description and structured data of a page. See headFor for the options. */
const SEO = (page) => {
  const pathname = useLocation().pathname.replace(/\/+$/, '') || '/';
  const head = headFor({ ...page, pathname });
  const text = JSON.stringify(head);
  keepForBuild(head);

  useEffect(() => {
    const current = JSON.parse(text);
    document.title = current.title;
    headTags(current).forEach(setTag);
    setGraph(current.graph);
  }, [text]);

  return null;
};

export default SEO;
