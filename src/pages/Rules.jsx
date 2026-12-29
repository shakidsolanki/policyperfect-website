import { ClockTable } from '../components/ClaimGuide';
import PageHead from '../components/PageHead';
import SEO from '../components/SEO';
import Terms from '../components/Terms';
import { Rich } from '../components/Rich';
import { pages } from '../data/pages';
import { buyerRights, claimRules, clocks, complaintSteps, healthRules, lifeRules, motorRules, ruleSources, rulesInfo, taxRules } from '../data/rules';
import { fill } from '../lib/fill';

const text = pages.rules;

const Rules = () => (
  <>
    <SEO title={text.seoTitle} description={text.seoDescription} />
    <PageHead title={text.title} art="liability" photo={text.photo}>
      <p>{text.intro}</p>
    </PageHead>
    <nav className="section-nav" aria-label="On this page">
      <div className="wrap">{Object.entries(text.menu).map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</div>
    </nav>
    <div className="wrap article article-wide">
      <section id="buying"><h2>{text.buying}</h2><Terms items={buyerRights} /></section>
      <section id="time">
        <h2>{text.time}</h2>
        <h3>{text.timeHealth}</h3><ClockTable rows={clocks.health} />
        <h3>{text.timeGeneral}</h3><ClockTable rows={clocks.general} />
        <h3>{text.timeLife}</h3><ClockTable rows={clocks.life} />
      </section>
      <section id="rejection"><h2>{text.rejection}</h2><Terms items={claimRules} /></section>
      <section id="health"><h2>{text.health}</h2><Terms items={healthRules} /></section>
      <section id="motor"><h2>{text.motor}</h2><Terms items={motorRules} /></section>
      <section id="life"><h2>{text.life}</h2><Terms items={lifeRules} /></section>
      <section id="gst"><h2>{text.gst}</h2><Terms items={taxRules} /></section>
      <section id="complaint">
        <h2>{text.complaint}</h2>
        <ol className="claim-steps">{complaintSteps.map(([title, text]) => <li key={title}><strong>{title}</strong><p>{text}</p></li>)}</ol>
      </section>
      <section>
        <h2>{text.sources}</h2>
        <p><Rich>{fill(text.sourcesText, { checked: rulesInfo.checked })}</Rich></p>
        <ul>{ruleSources.map(([label, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
      </section>
    </div>
  </>
);

export default Rules;
