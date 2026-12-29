import { Link, useParams } from 'react-router-dom';
import PageHead from '../components/PageHead';
import QuoteForm from '../components/QuoteForm';
import SEO from '../components/SEO';
import ProductTile from '../components/ProductTile';
import { Rich } from '../components/Rich';
import NotFound from './NotFound';
import { pages } from '../data/pages';
import { groups, shownProducts } from '../data/products';

const text = pages.quote;

const Quote = () => {
  const { slug } = useParams();
  const product = shownProducts().find((item) => item.slug === slug);
  if (slug && !product) return <NotFound />;

  if (product) {
    return (
      <>
        <SEO canonical={`/${product.slug}`} title={`${product.name} quote`} description={`Ask for a ${product.name.toLowerCase()} quote. Leave your number and we will call you, anywhere in India.`} />
        <PageHead title={`${product.name} ${text.word}`} art={product.icon} photo={product.photo} form={<QuoteForm product={product} key={product.slug} />}>
          <ul className="list-yes">{text.steps.map((step) => <li key={step}>{step}</li>)}</ul>
          <p><Link to="/get-quote">{text.other}</Link></p>
        </PageHead>
        <p className="wrap quote-promise">{text.promise}</p>
      </>
    );
  }

  return (
    <>
      <SEO title={text.seoTitle} description={text.seoDescription} />
      <PageHead title={text.title}><p><Rich>{text.intro}</Rich></p></PageHead>
      <div className="wrap catalogue">
        {groups.map(({ id, label }) => (
          <section key={id}>
            <h2>{label}</h2>
            <div className="tiles">
              {shownProducts().filter(({ group }) => group === id).map((item) => <ProductTile key={item.slug} product={item} to={`/get-quote/${item.slug}`} />)}
            </div>
          </section>
        ))}
      </div>
    </>
  );
};

export default Quote;
