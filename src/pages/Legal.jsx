import PageHead from '../components/PageHead';
import { Sections } from '../components/Rich';
import SEO from '../components/SEO';

const Legal = ({ page }) => (
  <>
    <SEO title={page.title} description={page.summary} />
    <PageHead title={page.title}><p>{page.summary}</p></PageHead>
    <div className="wrap article article-single legal">
      <p className="small">{page.updated}</p>
      <Sections items={page.sections} />
    </div>
  </>
);

export default Legal;
