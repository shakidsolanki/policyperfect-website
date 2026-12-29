import { Link } from 'react-router-dom';
import { MessageCircle, Phone } from 'lucide-react';
import { pages } from '../data/pages';
import { telLink, whatsappLink } from '../data/site';

/** Fixed to the bottom on phones, where a floating button would cover the forms. */
const ContactBar = () => (
  <div className="contact-bar">
    <a href={telLink()}><Phone size={18} strokeWidth={1.5} aria-hidden="true" />{pages.frame.barCall}</a>
    <a href={whatsappLink(pages.frame.whatsappMessage)} target="_blank" rel="noreferrer">
      <MessageCircle size={18} strokeWidth={1.5} aria-hidden="true" />{pages.frame.barWhatsapp}
    </a>
    <Link to="/get-quote" className="contact-bar-main">{pages.frame.barQuote}</Link>
  </div>
);

export default ContactBar;
