import { displayLogo, site } from '../data/site';

const SHORT_NAME = 'Policy Perfect';
const SHARE_PICTURE = '/share.jpg';
const OFFICE = `${site.url}/#office`;
const WEBSITE = `${site.url}/#website`;

const INDIA = { '@type': 'Country', name: 'India' };

const phoneNumber = () => {
  const digits = site.phone.replace(/\D/g, '');
  return `+${digits.length === 10 ? `91${digits}` : digits}`;
};

// Google wants 09:00, the page says "9 am to 7 pm".
const clockTimes = () => [...site.hours.matchAll(/(\d{1,2})(?:[:.](\d\d))?\s*(am|pm)/gi)]
  .map(([, hour, minutes = '00', half]) => `${String((Number(hour) % 12) + (half.toLowerCase() === 'pm' ? 12 : 0)).padStart(2, '0')}:${minutes}`);

const office = () => ({
  '@type': 'InsuranceAgency',
  '@id': OFFICE,
  name: site.name,
  url: `${site.url}/`,
  logo: `${site.url}${/^\/[a-z0-9_.-]+$/i.test(displayLogo()) ? displayLogo() : '/logo.png'}`,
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
  geo: { '@type': 'GeoCoordinates', latitude: 23.5940086, longitude: 72.3811897 },
  areaServed: INDIA,
  openingHoursSpecification: clockTimes().length !== 2 ? undefined : [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens: clockTimes()[0],
    closes: clockTimes()[1],
  }],
});

const breadcrumbs = (url, name) => ({
  '@type': 'BreadcrumbList',
  '@id': `${url}#path`,
  itemListElement: [['Home', `${site.url}/`], [name, url]].map(([label, item], index) => ({ '@type': 'ListItem', position: index + 1, name: label, item })),
});

const service = (url, { name, description, city }) => ({
  '@type': 'Service',
  '@id': `${url}#service`,
  name,
  description,
  serviceType: name,
  url,
  provider: { '@id': OFFICE },
  areaServed: city ? { '@type': 'City', name: city, containedInPlace: { '@type': 'State', name: 'Gujarat' } } : INDIA,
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
    canonical === pathname && {
      '@type': pathname === '/contact-us' ? 'ContactPage' : pathname === '/about-us' ? 'AboutPage' : 'WebPage',
      '@id': `${url}#page`, url, name: title, description, inLanguage: 'en-IN',
      isPartOf: { '@id': WEBSITE },
      ...(!isHome && { breadcrumb: { '@id': `${url}#path` } }),
      ...(product && { mainEntity: { '@id': `${url}#service` } }),
    },
    !isHome && canonical === pathname && breadcrumbs(url, heading),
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
