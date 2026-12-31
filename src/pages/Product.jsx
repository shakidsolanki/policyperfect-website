import { Link } from 'react-router-dom';
import Art from '../components/Art';
import ClaimGuide from '../components/ClaimGuide';
import PageHead from '../components/PageHead';
import ProductTile from '../components/ProductTile';
import QuoteForm from '../components/QuoteForm';
import SEO from '../components/SEO';
import Terms from '../components/Terms';
import { Rich } from '../components/Rich';
import { claimGuides } from '../data/claims';
import { guides } from '../data/guides';
import { pages } from '../data/pages';
import { shownProducts } from '../data/products';
import * as rules from '../data/rules';
import { fill } from '../lib/fill';

const text = pages.product;

const Product = ({ product }) => {
  const guide = guides[product.slug];
  const related = shownProducts().filter(({ group, slug }) => group === product.group && slug !== product.slug).slice(0, 5);

  return (
    <>
      <SEO
        title={fill(text.seoTitle, { insurance: product.name })}
        description={fill(text.seoDescription, { insurance: product.name, line: product.line.replace(/[.!?]+$/, '') })}
        heading={product.name}
        product={{ name: product.name, description: product.intro }}
        faq={guide.faq}
      />
      <PageHead title={product.name} art={product.icon} photo={product.photo} form={<QuoteForm product={product} />}>
        <p>{product.intro}</p>
      </PageHead>

      <nav className="section-nav" aria-label="On this page">
        <div className="wrap">{Object.entries(text.menu).map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</div>
      </nav>

      <div className="wrap with-aside">
        <div className="article">
          <section id="cover">
            <h2>{text.covers}</h2>
            <ul className="list-yes">{product.covers.map((item) => <li key={item}>{item}</li>)}</ul>
            <h3>{text.excludes}</h3>
            <ul className="list-no">{product.excludes.map((item) => <li key={item}>{item}</li>)}</ul>
            <p className="small">{text.coversNote}</p>
          </section>

          <section id="types">
            <h2>{guide.kindsTitle || text.kinds}</h2>
            <dl className={guide.kindIcons ? 'kinds kinds-pictures' : 'kinds'}>
              {guide.kinds.map(([name, about], index) => (
                <div key={name}>
                  <dt>{guide.kindIcons?.[index] && <Art name={guide.kindIcons[index]} />}<span>{name}</span></dt>
                  <dd>{about}</dd>
                </div>
              ))}
            </dl>
            {guide.addons.length > 0 && (
              <>
                <h3>{text.addons}</h3>
                <ul className="two-columns">{guide.addons.map((addon) => <li key={addon}>{addon}</li>)}</ul>
              </>
            )}
          </section>

          <section id="price">
            <h2>{text.price}</h2>
            <ul className="two-columns">{guide.price.map((item) => <li key={item}>{item}</li>)}</ul>
            {guide.table && (
              <>
                <h3>{guide.table.title}</h3>
                <p>{guide.table.note}</p>
                <table className="table"><tbody>{guide.table.rows.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody></table>
              </>
            )}
            <h3>{text.tips}</h3>
            <Terms items={product.tips} />
            <h3>{text.documents}</h3>
            <ul>{product.documents.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>

          <ClaimGuide guide={claimGuides[guide.claim]} />

          <section id="rules">
            <h2>{text.rules}</h2>
            {guide.rules && <Terms items={rules[guide.rules]} />}
            <p><Rich>{text.rulesText}</Rich></p>
          </section>

          <section id="questions">
            <h2>{text.questions}</h2>
            <div className="faq">
              {guide.faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
            </div>
          </section>

          <section id="office">
            <h2>{fill(text.local, { insurance: product.name })}</h2>
            <p><Rich>{text.localText}</Rich></p>
            {product.group === 'vehicle' && (
              <p><Link to="/motor-insurance-ahmedabad">Renewals and garage questions for drivers in Ahmedabad</Link></p>
            )}
          </section>
        </div>
        <aside className="related">
          <h2>{text.related}</h2>
          {related.map((item) => <ProductTile key={item.slug} product={item} />)}
          <a className="button" href="#quote">{pages.frame.button}</a>
        </aside>
      </div>
    </>
  );
};

export default Product;
