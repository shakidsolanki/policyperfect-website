import { pages } from '../data/pages';

const paper = pages.paper;

/** A made-up motor policy with the notes an adviser would write beside it. */
const PolicyPaper = () => (
  <figure className="paper">
    <div className="paper-sheet">
      <div className="paper-head">
        <span>{paper.title}</span>
        <span>{paper.tag}</span>
      </div>
      <dl>
        {paper.rows.map(({ label, value, note }) => (
          <div className="paper-row" key={label}>
            <dt>{label}</dt>
            <dd>
              <span className={note ? 'marked' : undefined}>
                {value}
                {note && <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M1 5.5C18 2.5 37 2 55 3.6S86 5.8 99 2.4" /></svg>}
              </span>
            </dd>
            {note && <dd className="paper-note">{note}</dd>}
          </div>
        ))}
      </dl>
      <div className="paper-total"><span>{paper.totalLabel}</span><span>{paper.total}</span></div>
    </div>
    <figcaption>{paper.caption}</figcaption>
  </figure>
);

export default PolicyPaper;
