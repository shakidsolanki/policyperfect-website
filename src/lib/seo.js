import { site } from '../data/site';

const SHORT_NAME = 'Policy Perfect';
const SHARE_PICTURE = '/share.jpg';
const OFFICE = `${site.url}/#office`;
const WEBSITE = `${site.url}/#website`;

const phoneNumber = () => {
  const digits = site.phone.replace(/\D/g, '');
  return `+${digits.length === 10 ? `91${digits}` : digits}`;
};

const office = () => ({
  '@type': 'FinancialService',
  '@id': OFFICE,
  name: site.name,
  url: `${site.url}/`,
  logo: `${site.url}/logo.png`,
  image: `${site.url}${SHARE_PICTURE}`,
  telephone: phoneNumber(),
  email: site.email,
  foundingDate: '2024-08-01',
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.addressLines.slice(0, -1).join(', '),
    addressLocality: 'Mahesana',
    addressRegion: 'Gujarat',
    postalCode: site.addressLines.join(' ').match(/\b\d{6}\b/)?.[0],
    addressCountry: 'IN',
  },
  hasMap: site.mapUrl,
  areaServed: [{ '@type': 'City', name: 'Mahesana', alternateName: 'Mehsana' }, { '@type': 'State', name: 'Gujarat' }],
  openingHoursSpecification: [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens: '09:00',
    closes: '19:00',
  }],
});

const breadcrumbs = (url, name) => ({
  '@type': 'BreadcrumbList',
  '@id': `${url}#path`,
  itemListElement: [['Home', `${site.url}/`], [name, url]].map(([label, item], index) => ({ '@type': 'ListItem', position: index + 1, name: label, item })),
});

const service = (url, { name, description }) => ({
  '@type': 'Service',
  '@id': `${url}#service`,
  name,
  description,
  serviceType: name,
  url,
  provider: { '@id': OFFICE },
  areaServed: { '@type': 'City', name: 'Mahesana' },
});

const questions = (url, faq) => ({
  '@type': 'FAQPage',
  '@id': `${url}#questions`,
  mainEntity: faq.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
});

/**
 * What search engines and shared links show for one page.
 * `canonical` names another page when this one only repeats it.
 */
export const headFor = ({ pathname, title, description, heading = title, canonical = pathname, noindex = false, product, faq }) => {
  const url = `${site.url}${canonical}`;
  const isHome = pathname === '/';
  const graph = [
    office(),
    { '@type': 'WebSite', '@id': WEBSITE, url: `${site.url}/`, name: site.name, alternateName: SHORT_NAME, inLanguage: 'en-IN', publisher: { '@id': OFFICE } },
    !isHome && breadcrumbs(url, heading),
    product && service(url, product),
    faq?.length > 0 && questions(url, faq),
  ].filter(Boolean);
  return {
    title: isHome || title.includes(SHORT_NAME) ? title : `${title} | ${SHORT_NAME}`,
    description,
    url,
    robots: noindex ? 'noindex' : 'index, follow, max-image-preview:large',
    image: `${site.url}${SHARE_PICTURE}`,
    graph: noindex ? null : { '@context': 'https://schema.org', '@graph': graph },
  };
};

/** The same head as attributes of tags, for the browser and for the pages written at build time. */
export const headTags = ({ title, description, url, robots, image }) => [
  ['meta', { name: 'description', content: description }],
  ['meta', { name: 'robots', content: robots }],
  ['link', { rel: 'canonical', href: url }],
  ['meta', { property: 'og:title', content: title }],
  ['meta', { property: 'og:description', content: description }],
  ['meta', { property: 'og:url', content: url }],
  ['meta', { property: 'og:image', content: image }],
];

/** Filled while a page is rendered at build time. */
export const builtHead = { current: null };
