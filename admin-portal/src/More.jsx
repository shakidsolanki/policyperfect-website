import { useEffect, useRef, useState } from 'react';
import { EllipsisVertical } from 'lucide-react';

/** The three dots. What is used rarely waits behind them: `items` are [Icon, label, onChoose, isDanger]. */
const More = ({ items }) => {
  const [open, setOpen] = useState(false);
  const place = useRef(null);
  const dots = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPress = (event) => { if (!place.current.contains(event.target)) setOpen(false); };
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      dots.current.focus();
    };
    document.addEventListener('pointerdown', onPress);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPress);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="more" ref={place}>
      <button type="button" className="icon-button" ref={dots} aria-label="More" title="More" aria-expanded={open} onClick={() => setOpen(!open)}><EllipsisVertical size={20} /></button>
      {open && (
        <ul className="more-list">
          {items.map(([Icon, label, onChoose, isDanger]) => <li key={label}><button type="button" className={isDanger ? 'danger' : undefined} onClick={() => { setOpen(false); onChoose(); }}><Icon size={18} aria-hidden="true" />{label}</button></li>)}
        </ul>
      )}
    </div>
  );
};

export default More;
