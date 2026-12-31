import { Link } from 'react-router-dom';
import Picture from './Picture';
import { Rich } from './Rich';
import { pages } from '../data/pages';
import { displayLogo, site, telLink } from '../data/site';
import { shownProducts } from '../data/products';
import { legalPages } from '../data/legal';
import { openLinks } from '../lib/accountLinks';

const text = pages.frame;
const popular = ['car-insurance', 'commercial-vehicle-insurance', 'health-insurance', 'life-insurance', 'business-insurance'];

const Footer = () => (
  <footer className="footer">
    <div className="wrap footer-grid">
      <div>
        <Picture src={displayLogo()} alt={site.name} width="190" height="42" loading="lazy" />
        <address>
          {site.addressLines.map((line) => <span key={line}>{line}</span>)}
        </address>
        <p><a href={telLink()}>{site.phone}</a><br /><a href={`mailto:${site.email}`}>{site.email}</a></p>
      </div>
      <nav aria-label="Insurance">
        <h2>{text.footerInsurance}</h2>
        {shownProducts().filter(({ slug }) => popular.includes(slug)).map(({ slug, name }) => <Link key={slug} to={`/${slug}`}>{name}</Link>)}
        <Link to="/all-insurance">{text.footerAll}</Link>
      </nav>
      <nav aria-label="Help">
        <h2>{text.footerHelp}</h2>
        {openLinks(text.footerLinks).map(({ to, label }) => <Link key={to} to={to}>{label}</Link>)}
      </nav>
      <nav aria-label="Legal">
        <h2>{text.footerLegal}</h2>
        {Object.entries(legalPages).map(([slug, { title }]) => <Link key={slug} to={`/${slug}`}>{title}</Link>)}
      </nav>
    </div>
    <div className="wrap footer-note">
      <p>
        <Rich>{text.footerNote}</Rich>
        {site.registration && ` ${site.registration}`}
      </p>
      <p suppressHydrationWarning>© {new Date().getFullYear()} {site.name}</p>
    </div>
  </footer>
);

export default Footer;
