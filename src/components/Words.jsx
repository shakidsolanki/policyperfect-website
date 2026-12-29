import { Fragment } from 'react';

/** Heading text whose words rise into place one after another. */
const Words = ({ children }) => children.split(' ').map((word, index) => (
  <Fragment key={`${word}-${index}`}>
    {index > 0 && ' '}
    <span className="word"><span style={{ animationDelay: `${120 + index * 70}ms` }}>{word}</span></span>
  </Fragment>
));

export default Words;
