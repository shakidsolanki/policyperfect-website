import Picture from './Picture';
import { insurers as companies } from '../data/insurers';
import { pages } from '../data/pages';

const SECONDS_PER_LOGO = 4.5;

const Row = ({ insurers, reverse }) => (
  <div className={reverse ? 'insurer-row insurer-row-back' : 'insurer-row'}>
    <div className="insurer-track" style={{ animationDuration: `${insurers.length * SECONDS_PER_LOGO}s` }}>
      {/* The second copy closes the loop. Screen readers and the Tab key skip it. */}
      {[false, true].map((copy) => (
        <ul key={String(copy)} aria-hidden={copy || undefined}>
          {insurers.map(({ name, logo, url, tint }) => (
            <li key={name}>
              <a href={url} target="_blank" rel="noopener noreferrer" tabIndex={copy ? -1 : undefined}>
                <span className="insurer-logo" style={tint ? { background: tint } : undefined}><Picture src={logo} width="146" height="58" loading="lazy" decoding="async" fetchPriority="low" /></span>
                <span className="insurer-name">{name}</span>
              </a>
            </li>
          ))}
        </ul>
      ))}
    </div>
  </div>
);

const Insurers = () => (
  <section className="section insurers">
    <div className="wrap">
      <h2>{pages.home.insurersTitle}</h2>
      <p className="lead">{pages.home.insurersText}</p>
    </div>
    {companies.life.length > 0 && <Row insurers={companies.life} />}
    {companies.general.length > 0 && <Row insurers={companies.general} reverse />}
  </section>
);

export default Insurers;
