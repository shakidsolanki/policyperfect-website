import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { AREAS, currentValue, describe, findText, tabsOf } from './lib/site';

const SHOWN = 40;

const Website = () => {
  const { saved, contentFailed } = useOutletContext();
  const [query, setQuery] = useState('');
  const found = findText(query, saved ?? {});
  const isChanged = (id) => (tabsOf(id).length ? tabsOf(id).map(([tab]) => tab) : [id]).some((part) => saved?.[part]);

  return (
    <>
      <header className="page-top"><h1>Website</h1></header>
      {contentFailed && <p className="notice" role="alert">Couldn't load your saved changes. Check your internet and reload.</p>}
      <input type="search" className="find" placeholder="Type any words you see on the website to change them" aria-label="Find a text on the website" value={query} onChange={(event) => setQuery(event.target.value)} />

      {query.trim().length > 1 ? (
        <section className="card">
          <h2>{found.length ? `${found.length} ${found.length === 1 ? 'place' : 'places'}` : "Couldn't find these words on the website"}</h2>
          <ul className="rows">
            {found.slice(0, SHOWN).map(({ id, path, text }) => (
              <li key={`${id}.${path}`}><Link to={`/website/${id}?at=${encodeURIComponent(path)}`}><strong>{describe(id).title}</strong><span>{text.length > 150 ? `${text.slice(0, 150)}…` : text}</span></Link></li>
            ))}
          </ul>
          {found.length > SHOWN && <p className="muted">Type a few more words to narrow it down.</p>}
        </section>
      ) : AREAS.map(({ title, text, ids }) => (
        <section className="card area" key={title}>
          <div><h2>{title}</h2><p className="muted">{text}</p></div>
          <ul>
            {ids.map((id) => (
              <li key={id}><Link to={`/website/${id}`}>{id.startsWith('product.') ? currentValue(id, saved ?? {}).name : describe(id).title}{isChanged(id) && <span className="changed">Changed</span>}<ChevronRight size={16} aria-hidden="true" /></Link></li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
};

export default Website;
