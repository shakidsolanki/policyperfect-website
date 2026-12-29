import { useSearchParams } from 'react-router-dom';
import ClaimGuide from '../components/ClaimGuide';
import LeadForm from '../components/LeadForm';
import PageHead from '../components/PageHead';
import { Sections } from '../components/Rich';
import SEO from '../components/SEO';
import Terms from '../components/Terms';
import { claimGuides } from '../data/claims';
import { pages } from '../data/pages';
import { claimRules, complaintSteps } from '../data/rules';

const text = pages.claims;

const Claims = () => {
  const [params, setParams] = useSearchParams();
  const type = claimGuides[params.get('type')] ? params.get('type') : 'motor';
  const guide = claimGuides[type];

  return (
    <>
      <SEO title={text.seoTitle} description={text.seoDescription} />
      <PageHead title={text.title} art="claim" photo={text.photo}>
        <p>{text.intro}</p>
      </PageHead>
      <div className="wrap claim-picker">
        <div className="choices" role="radiogroup" aria-label={text.pickerLabel}>
          {Object.entries(claimGuides).map(([key, { label }]) => (
            <label className="choice" key={key}>
              <input type="radio" name="claim-type" checked={key === type} onChange={() => setParams({ type: key }, { replace: true, preventScrollReset: true })} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="wrap with-aside">
        <div className="article">
          <div className="swap" key={type}><ClaimGuide guide={guide} /></div>
          <section>
            <h2>{text.rulesTitle}</h2>
            <Terms items={claimRules} />
          </section>
          <section id="complaint">
            <h2>{text.complaintTitle}</h2>
            <ol className="claim-steps">
              {complaintSteps.map(([title, text]) => <li key={title}><strong>{title}</strong><p>{text}</p></li>)}
            </ol>
          </section>
          <Sections items={text.sections} />
        </div>
        <aside><LeadForm type="claim" title={text.formTitle} note={text.formNote} button={text.formButton} topic={guide.label} fields={text.fields} messageLabel={text.formMessage} /></aside>
      </div>
    </>
  );
};

export default Claims;
