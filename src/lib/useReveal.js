import { useLayoutEffect } from 'react';

const TARGETS = [
  '[data-reveal]', '.section h2', '.lead', '.tile', '.paper-row', '.tips > div', '.clock > div',
  '.article h2', '.article h3', '.article li', '.kinds > div', '.table tr', '.faq details', '.contact-list > div',
  '.directory li', '.directory h2', '.catalogue h2', '.with-aside > aside', '.footer-grid > *',
].join(',');
const STAGGER_MS = 40;
const MAX_STEPS = 6;
const DONE_MS = 1500;

let firstPage = true;

/** Brings content in as it scrolls into view, one item after another. */
export const useReveal = (pathname) => {
  useLayoutEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const timers = [];
    // The first page is readable before this code runs. What a visitor already sees must not disappear again.
    // The first report of the observer tells where everything is, without making the browser measure twice.
    let sorting = firstPage;
    firstPage = false;
    const observer = new IntersectionObserver((entries) => {
      if (sorting) {
        sorting = false;
        const bottom = window.innerHeight;
        entries.forEach(({ target, boundingClientRect }) => {
          if (boundingClientRect.top < bottom) observer.unobserve(target);
          else target.classList.add('reveal');
        });
        return;
      }
      // Items already scrolled past count as seen, so jumping down a page never leaves gaps above.
      const seen = entries.filter(({ isIntersecting, boundingClientRect }) => isIntersecting || boundingClientRect.bottom < 0);
      seen.forEach(({ target }, index) => {
        const delay = Math.min(index, MAX_STEPS) * STAGGER_MS;
        target.style.setProperty('--delay', `${delay}ms`);
        target.classList.add('reveal-in');
        observer.unobserve(target);
        // Hand the element back to its own hover transitions once it has arrived.
        timers.push(setTimeout(() => {
          target.classList.remove('reveal', 'reveal-in');
          target.style.removeProperty('--delay');
        }, DONE_MS + delay));
      });
    }, { rootMargin: '0px 0px -7% 0px' });

    const targets = [...document.querySelectorAll(TARGETS)].filter((element) => !element.closest('.form, .header'));
    targets.forEach((element) => {
      if (!sorting) element.classList.add('reveal');
      observer.observe(element);
    });
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
      targets.forEach((element) => element.classList.remove('reveal', 'reveal-in'));
    };
  }, [pathname]);
};
