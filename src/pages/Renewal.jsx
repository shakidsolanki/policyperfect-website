import LeadForm from '../components/LeadForm';
import PageHead from '../components/PageHead';
import { Rich, Sections } from '../components/Rich';
import SEO from '../components/SEO';
import { pages } from '../data/pages';

const text = pages.renewal;

const Renewal = () => (
  <>
    <SEO title={text.seoTitle} description={text.seoDescription} />
    <PageHead title={text.title} art="renewal" photo={text.photo}><p><Rich>{text.intro}</Rich></p></PageHead>
    <div className="wrap with-aside">
      <div className="article"><Sections items={text.sections} /></div>
      <aside><LeadForm type="renewal" title={text.formTitle} fields={text.fields} button={text.formButton} /></aside>
    </div>
  </>
);

export default Renewal;
