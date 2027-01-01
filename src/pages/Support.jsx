import LeadForm from '../components/LeadForm';
import PageHead from '../components/PageHead';
import { Rich, Sections } from '../components/Rich';
import SEO from '../components/SEO';
import { pages } from '../data/pages';

const text = pages.support;

const Support = () => {
  const question = { name: 'topic', label: text.topicLabel, type: 'choice', required: true, options: text.topics };
  return (
    <>
      <SEO title={text.seoTitle} description={text.seoDescription} />
      <PageHead title={text.title} art="support" photo={text.photo} form={<LeadForm type="support" title={text.formTitle} question={question} fields={text.fields} messageLabel={text.formMessage} button={text.formButton} />}>
        <p><Rich>{text.intro}</Rich></p>
      </PageHead>
      <div className="wrap article article-single"><Sections items={text.sections} /></div>
    </>
  );
};

export default Support;
