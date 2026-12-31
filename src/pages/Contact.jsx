import { Link } from 'react-router-dom';
import LeadForm from '../components/LeadForm';
import PageHead from '../components/PageHead';
import { Rich } from '../components/Rich';
import SEO from '../components/SEO';
import { pages } from '../data/pages';
import { site, telLink, whatsappLink } from '../data/site';

const text = pages.contact;

const Contact = () => (
  <>
    <SEO title={text.seoTitle} description={text.seoDescription} />
    <PageHead title={text.title} photo={text.photo}><p><Rich>{text.intro}</Rich></p></PageHead>
    <div className="wrap with-aside">
      <div className="article">
        <dl className="contact-list">
          <div><dt>{text.phoneLabel}</dt><dd><a href={telLink()}>{site.phone}</a></dd></div>
          <div><dt>{text.whatsappLabel}</dt><dd><a href={whatsappLink(pages.frame.whatsappMessage)} target="_blank" rel="noreferrer">{text.whatsappLink}</a></dd></div>
          <div><dt>{text.emailLabel}</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
          <div>
            <dt>{text.officeLabel}</dt>
            <dd>
              <address className="office">{site.addressLines.map((line) => <span key={line}>{line}</span>)}</address>
              <a href={site.mapUrl} target="_blank" rel="noreferrer">{text.mapLink}</a>
            </dd>
          </div>
        </dl>
        <p><Link to="/motor-insurance-ahmedabad">Motor insurance help by phone for Ahmedabad</Link></p>
        <section className="map">
          <h2>{text.mapTitle}</h2>
          <iframe src={site.mapEmbed} title={`${site.name}, ${site.addressLines.join(', ')}`} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
        </section>
      </div>
      <aside><LeadForm type="contact" title={text.formTitle} button={text.formButton} messageLabel={text.formMessage} /></aside>
    </div>
  </>
);

export default Contact;
