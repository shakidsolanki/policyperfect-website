import { Link } from 'react-router-dom';
import PageHead from '../components/PageHead';
import Picture from '../components/Picture';
import { Paragraphs, Rich, Sections } from '../components/Rich';
import SEO from '../components/SEO';
import { pages } from '../data/pages';
import { site } from '../data/site';

const text = pages.about;

const About = () => (
  <>
    <SEO title={text.seoTitle} description={text.seoDescription} />
    <PageHead title={text.title} photo={text.photo}><p><Rich>{text.intro}</Rich></p></PageHead>
    <dl className="wrap facts">
      {text.facts.map(([figure, about]) => <div key={figure} data-reveal><dt>{figure}</dt><dd>{about}</dd></div>)}
    </dl>
    <div className="wrap article article-single">
      <section>
        <h2>{text.foundersTitle}</h2>
        <Paragraphs text={text.foundersText} />
        <div className="founders">
          {text.founders.map(({ name, role, photo }) => (
            <div key={name} data-reveal>{photo && <Picture src={photo} alt={name} loading="lazy" />}<strong>{name}</strong><span>{role}</span></div>
          ))}
        </div>
      </section>
      <Sections items={text.sections} />
      <section>
        <h2>{text.officeTitle}</h2>
        <address className="office">{site.addressLines.map((line) => <span key={line}>{line}</span>)}</address>
        <p>{site.hours}. {site.sunday}.</p>
        {site.registration && <p>{site.registration}</p>}
        <Link className="button" to="/contact-us">{text.officeButton}</Link>
      </section>
    </div>
  </>
);

export default About;
