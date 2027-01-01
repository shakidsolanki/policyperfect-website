import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import Art from './Art';
import Picture from './Picture';
import { pages } from '../data/pages';
import { groups, shownProducts } from '../data/products';
import { ACCOUNT } from '../lib/accountLinks';
import { getAccountReady, useSignedIn } from '../lib/signedIn';
import { site, telLink, whatsappLink } from '../data/site';

const text = pages.frame;

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [picturesWanted, setPicturesWanted] = useState(false);
  const signedIn = useSignedIn();
  const headerRef = useRef(null);
  const closeTimer = useRef(null);

  const closeAll = () => {
    setMenuOpen(false);
    setProductsOpen(false);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen && !productsOpen) return undefined;
    const onKey = (event) => event.key === 'Escape' && closeAll();
    const onPress = (event) => !headerRef.current.contains(event.target) && closeAll();
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPress);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPress);
    };
  }, [menuOpen, productsOpen]);

  // The pictures of the list are loaded the first time it opens, not with every page.
  if ((menuOpen || productsOpen) && !picturesWanted) setPicturesWanted(true);

  // A mouse opens the list by pointing at it. Touch and keyboard use the button.
  // The short delay lets the pointer cross the gap between the button and the list.
  const hoverProducts = (open) => (event) => {
    if (event.pointerType !== 'mouse' || window.innerWidth <= 1120) return;
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setProductsOpen(open), open ? 60 : 220);
  };

  return (
    <>
      <div className="topbar">
        <div className="wrap">
          <span>{text.topLine}</span>
          <span><Link className="topbar-support" to="/support">{text.topSupport}</Link><a href={whatsappLink(text.whatsappMessage)} target="_blank" rel="noreferrer">{text.topWhatsapp}</a><a href={telLink()}>{text.topCall}</a></span>
        </div>
      </div>
      <header className={scrolled ? 'header header-scrolled' : 'header'} ref={headerRef}>
        <div className="wrap header-bar">
          <Link to="/" className="logo" onClick={closeAll}>
            <Picture src={site.logo} alt={`${site.name}, home`} width="190" height="42" />
          </Link>

          <nav id="site-nav" className={menuOpen ? 'nav nav-open' : 'nav'} aria-label="Main">
            <div className="nav-products" onPointerEnter={hoverProducts(true)} onPointerLeave={hoverProducts(false)}>
              <button type="button" className="nav-link" aria-expanded={productsOpen} aria-controls="product-list" onClick={(event) => setProductsOpen(event.detail && window.innerWidth > 1120 ? true : !productsOpen)}>
                {text.insurance} <ChevronDown size={16} aria-hidden="true" />
              </button>
              <div id="product-list" className={productsOpen ? 'product-list product-list-open' : 'product-list'}>
                <div className="product-list-inner">
                  {groups.map(({ id, label }) => (
                    <div className={`menu-group menu-group-${id}`} key={id}>
                      <p>{label}</p>
                      <div>
                        {shownProducts().filter(({ group }) => group === id).map(({ slug, icon, photo, name }) => (
                          <Link key={slug} to={`/${slug}`} onClick={closeAll}>{picturesWanted ? <Art name={icon} photo={photo} /> : <span className="art art-later" />}{name}</Link>
                        ))}
                      </div>
                    </div>
                  ))}
                  <Link className="menu-all" to="/all-insurance" onClick={closeAll}>{text.seeAll}</Link>
                </div>
              </div>
            </div>
            {text.links.filter(({ to }) => to !== ACCOUNT).map(({ to, label }) => <NavLink className="nav-link" key={to} to={to} onClick={closeAll}>{label}</NavLink>)}
            <NavLink className="nav-link nav-support" to="/support" onClick={closeAll}>{text.topSupport}</NavLink>
          </nav>

          {pages.account.on && <Link className="button button-plain button-small header-sign-in" to={ACCOUNT} onClick={closeAll} onPointerEnter={getAccountReady} onFocus={getAccountReady}>{signedIn ? text.links.find(({ to }) => to === ACCOUNT)?.label ?? pages.account.policies : pages.account.signIn}</Link>}
          <Link className="button button-small header-cta" to="/get-quote" onClick={closeAll}>{text.button}</Link>
          <button type="button" className="menu-button" aria-expanded={menuOpen} aria-controls="site-nav" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>
    </>
  );
};

export default Header;
