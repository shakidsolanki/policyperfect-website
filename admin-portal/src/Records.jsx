import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, MessageCircle, Phone, Trash2 } from 'lucide-react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import Ask from './Ask';
import More from './More';
import Toast from './Toast';
import { BIN_DAYS } from './lib/bin';
import { store } from './lib/store';
import { useFilters } from './lib/useFilters';
import { useToast } from './lib/useToast';

const HIDDEN = 'Hidden';
const OFFLINE = 'Check your internet and try again.';

/**
 * A page with a list. Clicking a row opens that record in place of the list.
 * `tabs` are { name: (item) => boolean }, the first one is shown at the start. `row(item)` gives
 * { name, time, line, mobile, status, tone }. `children(item, go, opened)` is the record; item is undefined for a new one.
 * `actOn(item)` says what hiding and deleting mean: { kind, ids, name, question, note, isHidden }. A row can
 * stand for several saved records, as a customer does for their policies. Then `isHidden(item)` tells whether
 * it is hidden, and `find(id)` gives { item, act } for the open record, where `act` is for a record inside the item.
 */
const Records = ({ title, noun, many, path, items, tabs, searchIn, placeholder, views, filters, row, emptyText, buttons, above, deleteWord = 'Delete', isHidden: isAway, actOn, find, children }) => {
  const { openId } = useParams();
  const { hidden } = useOutletContext();
  const isHidden = isAway ?? (({ id }) => hidden.has(id));
  const navigate = useNavigate();
  const [filter, setFilter, query] = useFilters();
  const [asking, setAsking] = useState(null);
  const [message, setMessage] = useToast();
  const record = useRef(null);
  const left = useRef(null);

  // A record starts at its top, and going back shows the list where it was left.
  useLayoutEffect(() => {
    if (openId) {
      window.scrollTo(0, 0);
      record.current?.focus({ preventScroll: true });
    } else if (left.current) {
      window.scrollTo(0, left.current.top);
      document.getElementById(left.current.row)?.focus({ preventScroll: true });
    }
  }, [openId]);

  const go = (id) => navigate({ pathname: id ? `${path}/${id}` : path, search: query });
  const openRow = (id) => {
    left.current = { top: window.scrollY, row: `row-${id}` };
    go(id);
  };
  const words = filter('search').trim().toLowerCase();
  const found = (items ?? []).filter((item) => !words || searchIn(item).filter(Boolean).join(' ').toLowerCase().includes(words));
  const shown = found.filter((item) => !isHidden(item));
  const [first] = Object.keys(tabs);
  const lists = { ...Object.fromEntries(Object.entries(tabs).map(([name, has]) => [name, shown.filter(has)])), [HIDDEN]: found.filter(isHidden) };
  const tab = lists[filter('show')] ? filter('show') : first;
  const visible = lists[tab];
  const opened = find ? find(openId) : { item: items?.find(({ id }) => id === openId) };
  const open = opened?.item;
  const act = open && { isHidden: isHidden(open), ...(opened.act ?? actOn(open)) };
  const isNew = openId === 'new';

  const hide = async (on) => {
    const change = async (next) => {
      try {
        await store.setHidden(act.ids, next);
        setMessage({ text: next ? act.hiddenText ?? `${act.name} is hidden. You'll find it under the Hidden tab.` : `${act.name} is back in the list.`, undo: () => change(!next) });
      } catch (error) {
        console.error('Hiding did not work:', error);
        setMessage({ text: `That didn't work. ${OFFLINE}`, bad: true });
        return false;
      }
      return true;
    };
    if (await change(on) && on) go(act.back?.id);
  };

  const remove = async () => {
    setAsking(null);
    const { kind, ids, name, back } = act;
    try {
      const binned = await store.toBin(kind, ids);
      if (ids.some((id) => hidden.has(id))) await store.setHidden(ids, false);
      go(back?.id);
      const undo = async () => {
        try {
          await store.putBack(binned);
          setMessage({ text: `${name} is back.` });
        } catch (error) {
          console.error('It could not be put back:', error);
          setMessage({ text: `That didn't work. It's still under Deleted. ${OFFLINE}`, bad: true });
        }
      };
      setMessage({ text: `${name} moved to Deleted.`, undo });
    } catch (error) {
      console.error('Deleting did not work:', error);
      setMessage({ text: `Couldn't delete it. ${OFFLINE}`, bad: true });
    }
  };

  const list = !openId && (
    <>
      <header className="page-top"><h1>{title}</h1>{buttons && <div className="page-buttons">{buttons(visible, go, tab)}</div>}</header>
      {above?.(visible, tab)}
      <section className="card list" aria-label={`List of ${many}`}>
        <div className="filters">
          {views}
          <input type="search" placeholder={placeholder} aria-label={`Search ${many}`} value={filter('search')} onChange={(event) => setFilter('search', event.target.value)} />
          {filters}
        </div>
        <div className="tabs">
          {Object.entries(lists).filter(([name, { length }]) => length || name === first || name === tab).map(([name, { length }]) => <button type="button" key={name} aria-pressed={tab === name} onClick={() => setFilter('show', name === first ? '' : name)}>{name} <span>{length}</span></button>)}
        </div>
        {!items && <p className="empty" role="status">Loading</p>}
        {items && !visible.length && <p className="empty">{items.length ? 'Nothing here. Try another tab, or clear the search.' : emptyText}</p>}
        <ul>
          {visible.map((item) => {
            const { name, time, line, mobile, status, tone } = row(item);
            return (
              <li key={item.id}>
                <button type="button" className="list-open" id={`row-${item.id}`} onClick={() => openRow(item.id)}>
                  <strong>{name}</strong>
                  <span className="list-line">{line}</span>
                  {status && <b className={`status status-${tone}`}>{status}</b>}
                  <time>{time}</time>
                </button>
                {mobile && (
                  <div className="list-contact">
                    <a className="call" href={`tel:+91${mobile}`} aria-label={`Call ${name}`}><Phone size={16} aria-hidden="true" /><span>{mobile}</span></a>
                    <a className="call list-whatsapp" href={`https://wa.me/91${mobile}`} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${name}`} title="WhatsApp"><MessageCircle size={17} aria-hidden="true" /></a>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );

  const openRecord = openId && (
    <>
      <h1 className="sr-only">{title}</h1>
      <div className="record-top">
        <button type="button" className="link" onClick={() => go(act?.back?.id)}><ArrowLeft size={18} aria-hidden="true" />{act?.back?.name ?? title}</button>
        {open && <More items={[act.isHidden ? [Eye, 'Show in the list again', () => hide(false)] : [EyeOff, 'Hide from the list', () => hide(true)], [Trash2, deleteWord, () => setAsking(act), true]]} />}
      </div>
      <section className="card detail" ref={record} tabIndex={-1} aria-label={noun}>
        {(open || isNew) ? children(open, go, opened) : <p className="empty">{items ? `This ${noun} isn't here any more. If it was deleted, look under Deleted.` : 'Loading'}</p>}
      </section>
    </>
  );

  return (
    <>
      {openRecord || list}
      {asking && <Ask question={asking.question} note={`${asking.note ? `${asking.note} ` : ''}Changed your mind later? It stays in Deleted for ${BIN_DAYS} days.`} yes={deleteWord} onYes={remove} onNo={() => setAsking(null)} />}
      <Toast message={message} />
    </>
  );
};

export default Records;
