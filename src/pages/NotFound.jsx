import { Link } from 'react-router-dom';
import PageHead from '../components/PageHead';
import SEO from '../components/SEO';
import { pages } from '../data/pages';

const text = pages.notFound;

const NotFound = () => (
  <>
    <SEO title={text.title} description={text.text} noindex />
    <PageHead title={text.title}>
      <p>{text.text}</p>
      <div className="actions"><Link className="button" to="/">{text.home}</Link><Link className="button button-plain" to="/contact-us">{text.contact}</Link></div>
    </PageHead>
  </>
);

export default NotFound;
