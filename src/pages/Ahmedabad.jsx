import { Link } from 'react-router-dom';
import PageHead from '../components/PageHead';
import SEO from '../components/SEO';
import { shownProducts } from '../data/products';
import { site, telLink, whatsappLink } from '../data/site';

const title = 'Car and commercial vehicle insurance in Ahmedabad';
const description = 'Compare car, bike and pickup renewals in Ahmedabad by phone. Check what to ask a garage, what to send for a quote and how to follow up on a motor claim.';
const faq = [
  ['Do I have to travel to Mehsana for a quote?', 'No. Tell us your vehicle type, where it is registered and when your policy ends. We can discuss quotes by phone or WhatsApp. If the insurer needs an inspection, ask where it can be arranged.'],
  ['What if my pickup has a body fitted after purchase?', 'Mention the change when you ask for a quote. Compare the body type on the registration certificate with the description on the policy. Ask the insurer in writing how it will treat the fitted body and whether it needs a separate value or endorsement.'],
  ['Can I use my usual garage in Ahmedabad?', 'Give the insurer the exact garage name and branch before you book. Ask if cashless service is available for your vehicle and policy at that branch, and what approval the garage needs before starting repairs.'],
];
const message = 'I am in Ahmedabad and would like help with motor insurance.';

const Ahmedabad = () => {
  const products = shownProducts().filter(({ slug }) => ['car-insurance', 'bike-insurance', 'commercial-vehicle-insurance'].includes(slug));
  return (
    <>
      <SEO title={title} description={description} faq={faq}
        product={{ name: title, description, city: 'Ahmedabad' }} />
      <PageHead title={title} art="truck">
        <p>Get a quote, compare a renewal or follow up on a claim from Ahmedabad. Our office is in Mehsana, Gujarat. You can reach us by phone or WhatsApp.</p>
        <div className="actions">
          <a className="button" href={telLink()}>Call {site.phone}</a>
          <a href={whatsappLink(message)} target="_blank" rel="noreferrer">Ask on WhatsApp</a>
        </div>
      </PageHead>
      <div className="wrap article article-single">
        <section>
          <h2>What to have ready for a renewal</h2>
          <p>For a private car or two-wheeler, keep the registration certificate and current policy nearby. Check the expiry dates for own damage and third-party cover separately. Tell us about any claim since your last renewal.</p>
          <p>For a pickup doing deliveries between Naroda and Vatva, tell us what it carries, its registered gross vehicle weight and whether the body was fitted separately. For a taxi, include the seating capacity and permit area. This helps us ask for the right quote.</p>
          <p>To compare two prices, line up the insured declared value (IDV), deductible, add-ons and applicable no-claim bonus on both quotes. Ask for any differences in writing.</p>
          <p><Link to="/policy-renewal">Request a renewal call</Link></p>
          {products.length > 0 && <ul>{products.map(({ slug, name }) => (
            <li key={slug}><Link to={`/${slug}`}>{name}</Link> · <Link to={`/get-quote/${slug}`}>Request a quote for {name.toLowerCase()}</Link></li>
          ))}</ul>}
        </section>
        <section>
          <h2>Choosing a garage after an accident</h2>
          <p>Report the incident through the insurer’s claims channel and keep the reference number. If your vehicle is at a garage near Sarkhej and your policy lists a different branch, confirm the exact workshop address with the insurer before agreeing to repairs.</p>
          <p>Ask for an itemised estimate. If the approved amount is lower, ask which parts, labour charges or deductions explain the difference. Keep the estimate, written approval and final invoice together.</p>
          <ul>
            <li><Link to="/claim-assistance?type=motor">Car and bike claim steps</Link></li>
            <li><Link to="/claim-assistance?type=commercial">Truck, pickup and taxi claim documents</Link></li>
            <li><Link to="/grievance-redressal">How to raise a complaint</Link></li>
          </ul>
          <p className="small">The insurer decides coverage and settlement under your policy. A call to Policy Perfect does not register a claim with the insurer.</p>
        </section>
        <section>
          <h2>Questions about motor insurance</h2>
          <div className="faq">{faq.map(([question, answer]) => (
            <details key={question}><summary>{question}</summary><p>{answer}</p></details>
          ))}</div>
        </section>
        <section lang="gu">
          <h2>અમદાવાદથી વાહન વીમા માટે મદદ</h2>
          <p>અમારી ઓફિસ મહેસાણામાં છે. અમદાવાદથી તમે ફોન કે વોટ્સએપ પર મદદ લઈ શકો છો. વાહનનો પ્રકાર અને વીમાની મુદત પૂરી થવાની તારીખ જણાવો. ક્લેમ માટે વીમા કંપનીએ આપેલો રેફરન્સ નંબર તૈયાર રાખો.</p>
          <p><Link to="/contact-us">સંપર્કની વિગતો અને ઓફિસનું સરનામું</Link></p>
        </section>
      </div>
    </>
  );
};

export default Ahmedabad;
