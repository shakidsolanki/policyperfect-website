import { Link } from 'react-router-dom';

const LINK = /\[([^\]]+)\]\(((?:\/|https:\/\/|tel:|mailto:)[^)\s]*)\)/g;

/** Text in which [words](/address) becomes a link. */
export const Rich = ({ children }) => {
  const parts = children.split(LINK);
  return parts.map((part, index) => {
    if (index % 3 === 0) return part;
    if (index % 3 === 2) return null;
    const to = parts[index + 1];
    if (to.startsWith('/')) return <Link key={index} to={to}>{part}</Link>;
    return <a key={index} href={to} target={to.startsWith('https') ? '_blank' : undefined} rel="noreferrer">{part}</a>;
  });
};

/** A blank line starts a new paragraph. Lines that begin with "- " form a list. */
export const Paragraphs = ({ text }) => text.split(/\n\s*\n/).filter((block) => block.trim()).map((block, index) => {
  const lines = block.split('\n').filter((line) => line.trim());
  if (lines.every((line) => line.startsWith('- '))) return <ul key={index}>{lines.map((line) => <li key={line}><Rich>{line.slice(2)}</Rich></li>)}</ul>;
  return <p key={index}><Rich>{lines.join(' ')}</Rich></p>;
});

/** Sections with a heading and text, as written in the admin panel. */
export const Sections = ({ items }) => items.map(({ heading, text }) => <section key={heading}><h2>{heading}</h2><Paragraphs text={text} /></section>);
