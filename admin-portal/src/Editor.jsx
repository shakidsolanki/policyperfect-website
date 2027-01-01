import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Link, useBlocker, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { ObjectFields } from './Fields';
import { findProblems, prepare } from './lib/fields';
import { SITE, changesOf, currentValue, describe, originals, same, tabsOf } from './lib/site';
import { store } from './lib/store';

const LEAVE = 'Your changes are not saved. Leave without saving?';

const EditorForm = ({ id, saved, contentFailed }) => {
  const [stored, setStored] = useState(() => currentValue(id, saved));
  const [draft, setDraft] = useState(stored);
  const [problems, setProblems] = useState({});
  const [state, setState] = useState('');
  const [params] = useSearchParams();
  const formRef = useRef(null);
  const { path } = describe(id);
  const changed = !same(draft, stored);
  const isOriginal = same(draft, originals[id]);

  const blocker = useBlocker(changed);
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    if (window.confirm(LEAVE)) blocker.proceed();
    else blocker.reset();
  }, [blocker]);
  useEffect(() => {
    if (!changed) return undefined;
    const warn = (event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);

  const show = (place) => {
    const field = formRef.current?.querySelector(`[data-path="${CSS.escape(place)}"]`);
    field?.scrollIntoView({ block: 'center' });
    field?.querySelector('input, textarea, select')?.focus({ preventScroll: true });
  };
  const wanted = params.get('at');
  useEffect(() => { if (wanted) show(wanted); }, [wanted]);

  const save = async (event) => {
    event.preventDefault();
    const next = prepare(id, draft);
    const found = findProblems(id, next);
    setProblems(found);
    const [first] = Object.keys(found);
    if (first !== undefined) {
      // Empty rows are removed before the check, so the form shows what was checked.
      setDraft(next);
      setState('');
      requestAnimationFrame(() => show(first));
      return;
    }
    setState('saving');
    try {
      await store.saveText(id, same(next, originals[id]) ? null : JSON.stringify(changesOf(id, next)));
      setStored(next);
      setDraft(next);
      setState('saved');
    } catch (error) {
      console.error('Text was not saved:', error);
      setState('failed');
    }
  };

  const edit = (next) => { setDraft(next); setState(''); };
  const count = Object.keys(problems).length;
  const status = { saving: 'Saving', saved: 'Saved. The website shows it the next time a page is opened.', failed: 'Not saved. Check your internet and try again.' }[state]
    ?? (count ? problems[''] ?? `${count} ${count === 1 ? 'box needs' : 'boxes need'} attention.` : changed ? 'You have changes that are not saved.' : 'No changes.');

  return (
    <form className="card editor" ref={formRef} onSubmit={save} noValidate>
      {contentFailed && <p className="notice" role="alert">Saved changes could not be loaded, so saving is off. The new database rules may not be published yet.</p>}
      <ObjectFields context={{ id, problems }} value={draft} original={originals[id]} onChange={edit} />
      <div className="save-bar">
        <p role="status" className={state === 'failed' || count ? 'problem' : state === 'saved' ? 'good' : 'muted'}>{status}</p>
        <a className="link" href={`${SITE}${path}`} target="_blank" rel="noreferrer"><ExternalLink size={16} aria-hidden="true" />Open the page</a>
        {!isOriginal && <button type="button" className="link" onClick={() => { edit(structuredClone(originals[id])); setProblems({}); }}>Restore the original</button>}
        <button type="submit" className="button" disabled={!changed || state === 'saving' || contentFailed}>Save</button>
      </div>
    </form>
  );
};

const Editor = () => {
  const { id } = useParams();
  const { saved, contentFailed } = useOutletContext();
  if (!originals[id]) return <p className="empty">This part of the website does not exist. <Link to="/website">Back to the website</Link></p>;
  if (!saved && !contentFailed) return <p className="empty" role="status">Loading</p>;
  const tabs = tabsOf(id);

  return (
    <>
      <header className="page-top page-top-editor">
        <Link className="link" to="/website"><ArrowLeft size={18} aria-hidden="true" />Website</Link>
        <h1>{describe(id).title}</h1>
        {tabs.length > 0 && <nav className="tabs" aria-label="Parts of this insurance">{tabs.map(([tab, label]) => <Link key={tab} to={`/website/${tab}`} aria-current={tab === id ? 'page' : undefined}>{label}</Link>)}</nav>}
      </header>
      <EditorForm key={id} id={id} saved={saved ?? {}} contentFailed={contentFailed} />
    </>
  );
};

export default Editor;
