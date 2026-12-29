import CountUp from './CountUp';
import { pages } from '../data/pages';
import { clocks } from '../data/rules';

const text = pages.product;

/** Steps, papers, reasons for rejection and good habits for one kind of claim. */
const ClaimGuide = ({ guide }) => (
  <>
    <section id="claim">
      <h2>{text.claim}</h2>
      <ol className="claim-steps">
        {guide.steps.map(([title, step]) => <li key={title}><strong>{title}</strong><p>{step}</p></li>)}
      </ol>
      <h3>{text.claimPapers}</h3>
      <ul className="two-columns">{guide.papers.map((paper) => <li key={paper}>{paper}</li>)}</ul>
      {guide.clock && (
        <>
          <h3>{text.claimTime}</h3>
          <ClockTable rows={clocks[guide.clock]} />
        </>
      )}
    </section>
    <section id="rejection">
      <h2>{text.rejected}</h2>
      <ul className="list-no">{guide.rejected.map((reason) => <li key={reason}>{reason}</li>)}</ul>
      <h3>{text.safer}</h3>
      <ul className="list-yes">{guide.safer.map((habit) => <li key={habit}>{habit}</li>)}</ul>
    </section>
  </>
);

export const ClockTable = ({ rows }) => (
  <dl className="clock">
    {rows.map(([what, time, note]) => (
      <div key={what}><dt>{what}</dt><dd><CountUp text={time} /><span>{note}</span></dd></div>
    ))}
  </dl>
);

export default ClaimGuide;
