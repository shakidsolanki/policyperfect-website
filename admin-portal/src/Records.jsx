import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, PanelLeftClose, PanelLeftOpen, Trash2 } from 'lucide-react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { remember, remembered } from './lib/remember';
import { store } from './lib/store';
import { useFilters } from './lib/useFilters';

const HIDDEN = 'Hidden';
const LIST_OFF = 'list-off';
const MESSAGE_STAYS = 7000;

const capital = (word) => word[0].toUpperCase() + word.slice(1);

const AskDelete = ({ question, note, word, onYes, onNo }) => {
  const dialog = useRef(null);
  useEffect(() => { dialog.current.showModal(); }, []);
  return (
    <dialog ref={dialog} className="ask" aria-labelledby="ask-title" onCancel={(event) => { event.preventDefault(); onNo(); }}>
      <h2 id="ask-title">{question}</h2>
      <p>{note}</p>
      <div className="row">
        <button type="button" className="button button-danger" onClick={onYes}>{word}</button>
        <button type="button" className="button button-plain" onClick={onNo}>Keep it</button>
      </div>
    </dialog>
  );
};

/**
 * A page with a list on the left and the chosen record on the right.
 * `tabs` are { name: (item) => boolean }, the first one is shown at the start. `row(item)` gives
 * { name, time, line, status, tone }. `children(item, go)` is the record; item is undefined for a new one.
 */
const Records = ({ title, noun, many, path, items, tabs, searchIn, placeholder, filters, row, emptyText, buttons, above, deleteWord = 'Delete', deleteNote = 'This cannot be undone.', onDelete, children }) => {
  const { openId } = useParams();
  const { hidden } = useOutletContext();
  const navigate = useNavigate();
  const [filter, setFilter, query] = useFilters();
  const [listOff, setListOff] = useState(() => remembered(LIST_OFF));
  const [asking, setAsking] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(null), MESSAGE_STAYS);
    return () => clearTimeout(timer);
  }, [message]);

  const go = (id) => navigate({ pathname: id ? `${path}/${id}` : path, search: query });
  const words = filter('search').trim().toLowerCase();
  const found = (items ?? []).filter((item) => !words || searchIn(item).filter(Boolean).join(' ').toLowerCase().includes(words));
  const shown = found.filter(({ id }) => !hidden.has(id));
  const putAway = found.filter(({ id }) => hidden.has(id));
  const lists = Object.fromEntries([...Object.entries(tabs).map(([name, has]) => [name, shown.filter(has)]), ...(putAway.length || filter('show') === HIDDEN ? [[HIDDEN, putAway]] : [])]);
  const [first] = Object.keys(tabs);
  const tab = lists[filter('show')] ? filter('show') : first;
  const visible = lists[tab];
  const open = items?.find(({ id }) => id === openId);
  const isNew = openId === 'new';

  const switchList = () => {
    remember(LIST_OFF, !listOff);
    setListOff(!listOff);
  };

  const hide = async (item, on) => {
    try {
      await store.setHidden(item.id, on);
      if (on && item.id === openId) go();
      setMessage({ text: on ? `${capital(noun)} hidden. Find it under Hidden.` : `${capital(noun)} is back in the list.`, undo: () => hide(item, !on) });
    } catch (error) {
      console.error('Hiding did not work:', error);
      setMessage({ text: 'This was not saved. Check your internet and try again.', bad: true });
    }
  };

  const remove = async (item) => {
    setAsking(null);
    try {
      await onDelete(item);
      if (item.id === openId) go();
      if (hidden.has(item.id)) await store.setHidden(item.id, false);
      setMessage({ text: `${capital(noun)} deleted.` });
    } catch (error) {
      console.error('Deleting did not work:', error);
      setMessage({ text: `The ${noun} was not deleted. Check your internet and try again.`, bad: true });
    }
  };

  const SwitchIcon = listOff ? PanelLeftOpen : PanelLeftClose;
  const switchButton = <button type="button" className="button button-plain list-switch" aria-pressed={listOff} onClick={switchList}><SwitchIcon size={18} aria-hidden="true" />{listOff ? 'Show list' : 'Hide list'}</button>;

  return (
    <>
      <header className={openId ? 'page-top page-top-open' : 'page-top'}>
        <h1>{title}</h1>
        <div className="page-buttons">{switchButton}{buttons?.(visible, go)}</div>
      </header>
      {above?.(visible)}

      <div className={['card leads', openId && 'leads-open', listOff && 'leads-list-off'].filter(Boolean).join(' ')}>
        <section className="list" aria-label={`List of ${many}`}>
          <div className="tabs">
            {Object.entries(lists).map(([name, list]) => <button type="button" key={name} aria-pressed={tab === name} onClick={() => setFilter('show', name === first ? '' : name)}>{name} <span>{list.length}</span></button>)}
          </div>
          <div className="filters">
            <input type="search" placeholder={placeholder} aria-label={`Search ${many}`} value={filter('search')} onChange={(event) => setFilter('search', event.target.value)} />
            {filters}
          </div>
          {!items && <p className="empty" role="status">Loading {many}</p>}
          {items && !visible.length && <p className="empty">{items.length ? 'Nothing here. Try another tab or search.' : emptyText}</p>}
          <ul>
            {visible.map((item) => {
              const { name, time, line, status, tone } = row(item);
              const isHidden = hidden.has(item.id);
              return (
                <li key={item.id}>
                  <button type="button" className="list-open" aria-current={item.id === openId} onClick={() => go(item.id)}>
                    <span className="list-line"><strong>{name}</strong>{status && <b className={`status status-${tone}`}>{status}</b>}</span>
                    <span className="list-line"><span>{line}</span><time>{time}</time></span>
                  </button>
                  <div className="list-tools">
                    <button type="button" title={isHidden ? 'Unhide' : 'Hide'} aria-label={`${isHidden ? 'Unhide' : 'Hide'} ${name}`} onClick={() => hide(item, !isHidden)}>{isHidden ? <Eye size={17} /> : <EyeOff size={17} />}</button>
                    <button type="button" className="list-delete" title={deleteWord} aria-label={`${deleteWord} ${name}`} onClick={() => setAsking(item)}><Trash2 size={17} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="detail" aria-label={capital(noun)}>
          {(open || isNew) && (
            <div className="detail-top">
              <button type="button" className="link back" onClick={() => go()}><ArrowLeft size={18} aria-hidden="true" />Back to the list</button>
              {open && <button type="button" className="link" onClick={() => hide(open, !hidden.has(open.id))}>{hidden.has(open.id) ? <Eye size={17} aria-hidden="true" /> : <EyeOff size={17} aria-hidden="true" />}{hidden.has(open.id) ? 'Unhide' : 'Hide'}</button>}
              {open && <button type="button" className="link danger" onClick={() => setAsking(open)}><Trash2 size={17} aria-hidden="true" />{deleteWord}</button>}
            </div>
          )}
          {(open || isNew) && children(open, go)}
          {!open && !isNew && (listOff
            ? <div className="empty"><p>The list is hidden.</p>{switchButton}</div>
            : <p className="empty">{items && openId ? `This ${noun} is no longer here.` : `Choose ${/^[aeiou]/.test(noun) ? 'an' : 'a'} ${noun} from the list.`}</p>)}
        </section>
      </div>

      {asking && <AskDelete question={`${deleteWord} the ${noun} of ${row(asking).name}?`} note={deleteNote} word={deleteWord} onYes={() => remove(asking)} onNo={() => setAsking(null)} />}
      <div className="toast-place" role="status">{message && <p className={message.bad ? 'toast toast-bad' : 'toast'}>{message.text}{message.undo && <button type="button" onClick={message.undo}>Undo</button>}</p>}</div>
    </>
  );
};

export default Records;
