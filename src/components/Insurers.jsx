import { useEffect, useRef, useState } from 'react';
import Picture from './Picture';
import { insurers as companies } from '../data/insurers';
import { pages } from '../data/pages';

const SECONDS_PER_LOGO = 4.5;

/** True once the element is about to come into view. */
const useNear = (ref) => {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: '600px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return near;
};

const Row = ({ insurers, reverse, moving }) => (
  <div className={reverse ? 'insurer-row insurer-row-back' : 'insurer-row'}>
    <div className={moving ? 'insurer-track insurer-track-moving' : 'insurer-track'} style={{ animationDuration: `${insurers.length * SECONDS_PER_LOGO}s` }}>
      {/* The second copy closes the loop and comes just before the rows are seen. Screen readers and the Tab key skip it. */}
      {(moving ? [false, true] : [false]).map((copy) => (
        <ul key={String(copy)} aria-hidden={copy || undefined}>
          {insurers.map(({ name, logo, url, tint }) => (
            <li key={name}>
              <a href={url} target="_blank" rel="noopener noreferrer" tabIndex={copy ? -1 : undefined}>
                <span className="insurer-logo" style={tint ? { background: tint } : undefined}><Picture src={logo} loading="lazy" /></span>
                <span className="insurer-name">{name}</span>
              </a>
            </li>
          ))}
        </ul>
      ))}
    </div>
  </div>
);

const Insurers = () => {
  const ref = useRef(null);
  const moving = useNear(ref);
  return (
    <section className="section insurers" ref={ref}>
      <div className="wrap">
        <h2>{pages.home.insurersTitle}</h2>
        <p className="lead">{pages.home.insurersText}</p>
      </div>
      {companies.life.length > 0 && <Row insurers={companies.life} moving={moving} />}
      {companies.general.length > 0 && <Row insurers={companies.general} moving={moving} reverse />}
    </section>
  );
};

export default Insurers;
