import { Link } from 'react-router-dom';
import Art from '../components/Art';
import { ClockTable } from '../components/ClaimGuide';
import Insurers from '../components/Insurers';
import LeadForm from '../components/LeadForm';
import Picture from '../components/Picture';
import PolicyPaper from '../components/PolicyPaper';
import { Rich } from '../components/Rich';
import SEO from '../components/SEO';
import Words from '../components/Words';
import { pages } from '../data/pages';
import { shownProducts } from '../data/products';
import { clocks } from '../data/rules';
import { site, telLink } from '../data/site';

const text = pages.home;

const quick = () => text.quick.flatMap(({ slug, label }) => {
  const product = shownProducts().find((item) => item.slug === slug);
  return product ? [{ slug, label, icon: product.icon, photo: product.photo }] : [];
});

const Home = () => (
  <>
    <SEO title={text.seoTitle} description={text.seoDescription} />

    <section className="hero">
      <div className="wrap hero-grid">
        <div className="hero-text">
          <h1><Words>{text.title}</Words></h1>
          <p><Rich>{text.intro}</Rich></p>
          <div className="hero-buttons">
            <Link className="button button-gold" to="/get-quote">{pages.frame.button}</Link>
            <a href={telLink()}>{text.call}</a>
          </div>
        </div>
        <Picture className="hero-art" src={text.photo || '/hero.webp'} {...(!text.photo && { srcSet: '/hero-small.webp 640w, /hero.webp 1060w', sizes: '(max-width: 700px) 300px, 500px' })} width="1060" height="939" fetchPriority="high" />
      </div>
    </section>

    <section className="wrap quick" aria-labelledby="quick-title">
      <h2 id="quick-title">{text.quickTitle}</h2>
      <div className="quick-list">
        {quick().map(({ slug, label, icon, photo }, index) => (
          <Link key={slug} style={{ animationDelay: `${60 + index * 30}ms` }} to={`/${slug}`}><span><Art name={icon} photo={photo} eager /></span><strong>{label}</strong></Link>
        ))}
      </div>
      <Link className="button button-plain quick-all" to="/all-insurance">{text.productsLink}</Link>
    </section>

    <Insurers />

    <section className="section section-soft">
      <div className="wrap">
        <div className="section-top">
          <div>
            <h2>{text.timeTitle}</h2>
            <p className="lead">{text.timeText}</p>
          </div>
        </div>
        <div className="clock-cards">
          <div><h3>{text.timeHealth}</h3><ClockTable rows={clocks.health} /><Link to="/claim-assistance?type=health">{text.timeHealthLink}</Link></div>
          <div><h3>{text.timeGeneral}</h3><ClockTable rows={clocks.general} /><Link to="/claim-assistance?type=motor">{text.timeGeneralLink}</Link></div>
          <div><h3>{text.timeLife}</h3><ClockTable rows={clocks.life} /><Link to="/claim-assistance?type=life">{text.timeLifeLink}</Link></div>
        </div>
      </div>
    </section>

    <section className="section section-navy">
      <div className="wrap split split-even">
        <div>
          <h2>{text.printTitle}</h2>
          <p className="lead">{text.printText}</p>
          <Link className="button button-gold section-button" to="/claim-assistance">{text.printButton}</Link>
        </div>
        <div data-reveal="right"><PolicyPaper /></div>
      </div>
    </section>

    <section className="section">
      <div className="wrap split">
        <div>
          <h2>{text.renewTitle}</h2>
          <p className="lead">{text.renewText}</p>
          <Link className="button section-button" to="/policy-renewal">{text.renewButton}</Link>
        </div>
        <dl className="tips tips-large">
          {text.renewRows.map(([when, what]) => <div key={when}><dt>{when}</dt><dd>{what}</dd></div>)}
        </dl>
      </div>
    </section>

    <section className="section section-soft">
      <div className="wrap split">
        <div>
          <h2>{text.talkTitle}</h2>
          <p className="lead">{text.talkText}</p>
          <address className="office">{site.addressLines.map((line) => <span key={line}>{line}</span>)}</address>
          <p>{site.hours}<br />{site.sunday}</p>
          <a className="text-link" href={site.mapUrl} target="_blank" rel="noreferrer">{pages.contact.mapLink}</a>
        </div>
        <div data-reveal="right"><LeadForm type="contact" messageLabel={text.talkMessage} /></div>
      </div>
    </section>
  </>
);

export default Home;
