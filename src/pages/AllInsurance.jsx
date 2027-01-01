import { useState } from 'react';
import { Link } from 'react-router-dom';
import Art from '../components/Art';
import { Rich } from '../components/Rich';
import PageHead from '../components/PageHead';
import SEO from '../components/SEO';
import { directory } from '../data/guides';
import { pages } from '../data/pages';
import { groups, shownProducts } from '../data/products';

const text = pages.all;
const productOf = (slug) => shownProducts().find((product) => product.slug === slug);

const AllInsurance = () => {
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase();
  const found = directory.filter(({ name, text: about, slug }) => productOf(slug) && `${name} ${about}`.toLowerCase().includes(words));

  return (
    <>
      <SEO title={text.seoTitle} description={text.seoDescription} list={shownProducts()} />
      <PageHead title={text.title}>
        <p>{text.intro}</p>
        <input className="search" type="search" aria-label="Search insurance" placeholder={text.searchHint} value={query} onChange={(event) => setQuery(event.target.value)} />
      </PageHead>
      <div className="wrap directory">
        {groups.map(({ id, label }) => {
          const items = found.filter(({ slug }) => productOf(slug).group === id);
          if (items.length === 0) return null;
          return (
            <div key={id}>
              <h2>{label}</h2>
              <ul>
                {items.map(({ name, text: about, slug, icon }) => (
                  <li key={name}><Link to={`/${slug}`}><Art name={icon || productOf(slug).icon} photo={icon ? '' : productOf(slug).photo} /><strong>{name}</strong><span>{about}</span></Link></li>
                ))}
              </ul>
            </div>
          );
        })}
        {found.length === 0 && <p role="status"><Rich>{text.nothing}</Rich></p>}
      </div>
    </>
  );
};

export default AllInsurance;
