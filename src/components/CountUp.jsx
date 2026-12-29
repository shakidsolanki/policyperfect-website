import { useEffect, useRef, useState } from 'react';

const DURATION_MS = 1100;

/** Counts up to the number in a text such as "15 days" when it scrolls into view. */
const CountUp = ({ text }) => {
  const ref = useRef(null);
  const target = Number.parseInt(text, 10);
  const [value, setValue] = useState(target);

  useEffect(() => {
    if (!target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let frame;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / DURATION_MS, 1);
        setValue(Math.round(target * (1 - (1 - progress) ** 3)));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { rootMargin: '0px 0px -7% 0px' });
    observer.observe(ref.current);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target]);

  if (!target) return <strong>{text}</strong>;
  return (
    <strong ref={ref}>
      <span className="sr-only">{text}</span>
      <span className="count" aria-hidden="true">{value}{text.slice(String(target).length)}</span>
    </strong>
  );
};

export default CountUp;
