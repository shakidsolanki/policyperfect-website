/** A two-column list of terms and explanations. */
const Terms = ({ items }) => (
  <dl className="tips">{items.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>
);

export default Terms;
