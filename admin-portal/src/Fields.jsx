import { useEffect, useId, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { ANSWER_KINDS, isFixedList, isLong, isPicture, labelOf, newItem } from './lib/fields';
import { shrinkPicture } from './lib/picture';
import { SITE, isHidden, pathChoices, productChoices } from './lib/site';
import { store } from './lib/store';

const CLOUD = 'cloud:';

const PictureField = ({ value, original, onChange, label, path }) => {
  const [preview, setPreview] = useState('');
  const [state, setState] = useState('');
  const uploaded = value.startsWith(CLOUD);

  useEffect(() => {
    if (!uploaded) return undefined;
    let wanted = true;
    store.getPicture(value.slice(CLOUD.length)).then((data) => wanted && setPreview(data)).catch((error) => console.error(error));
    return () => { wanted = false; };
  }, [value, uploaded]);

  const choose = async (event) => {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    setState('Uploading');
    try {
      const data = await shrinkPicture(file);
      onChange(`${CLOUD}${await store.addPicture(data)}`);
      setState('');
    } catch (error) {
      console.error('Picture was not uploaded:', error);
      setState('The picture was not uploaded. Try a JPG or PNG file.');
    }
  };

  return (
    <div className="field" data-path={path}>
      <span>{label}</span>
      <div className="picture">
        {value ? <img className={path.startsWith('founders.') ? 'picture-round' : undefined} src={uploaded ? preview || undefined : `${SITE}${value}`} alt="" /> : <p className="muted">The website shows its own picture.</p>}
        <div>
          <label className="button button-plain">Choose a picture<input type="file" accept="image/*" onChange={choose} /></label>
          {value !== original && <button type="button" className="link" onClick={() => onChange(original)}>Use the original</button>}
          {state && <p role="status">{state}</p>}
        </div>
      </div>
    </div>
  );
};

const ListField = ({ context, name, value, original, parent, onChange, path, problem }) => {
  const isText = value.every((item) => typeof item === 'string') && typeof (original[0] ?? '') === 'string';
  const fixed = isFixedList(context.id, name, parent);
  const set = (index, item) => onChange(value.map((old, at) => (at === index ? item : old)));
  const move = (index, by) => {
    const next = [...value];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    onChange(next);
  };

  return (
    <fieldset className="group" data-path={path}>
      <legend>{labelOf(name)}</legend>
      <ol className={isText ? 'items' : 'items items-cards'}>
        {value.map((item, index) => {
          const at = `${path}.${index}`;
          return (
            <li key={index}>
              <div className="item-body">
                {typeof item === 'string'
                  ? <TextField context={context} name={name} label={`${labelOf(name)} ${index + 1}`} hideLabel value={item} original={original[index]} onChange={(next) => set(index, next)} path={at} />
                  : Array.isArray(item)
                    ? <div className="tuple">{item.map((cell, column) => <TextField key={column} context={context} name="" label={`${labelOf(name)} ${index + 1}, part ${column + 1}`} hideLabel value={cell} original={original[index]?.[column] ?? original[0]?.[column]} onChange={(next) => set(index, item.map((old, k) => (k === column ? next : old)))} path={`${at}.${column}`} />)}</div>
                    : <ObjectFields context={context} value={item} original={original[index] ?? original[0] ?? {}} onChange={(next) => set(index, next)} path={at} />}
              </div>
              {!fixed && (
                <div className="item-tools">
                  <button type="button" aria-label="Move up" title="Move up" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} /></button>
                  <button type="button" aria-label="Move down" title="Move down" disabled={index === value.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} /></button>
                  <button type="button" aria-label="Remove" title="Remove" onClick={() => onChange(value.filter((_, k) => k !== index))}><Trash2 size={16} /></button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {problem && <p className="problem">{problem}</p>}
      {!fixed && <button type="button" className="link add" onClick={() => onChange([...value, newItem(context.id, name, original)])}><Plus size={16} aria-hidden="true" />Add</button>}
    </fieldset>
  );
};

const TextField = ({ context, name, label = labelOf(name), hideLabel = false, value, original, onChange, path }) => {
  const id = useId();
  const problem = context.problems[path];
  const choices = name === 'slug' ? productChoices : name === 'to' ? pathChoices : null;
  const shared = { id, value, 'aria-invalid': Boolean(problem), 'aria-describedby': problem && `${id}-problem`, onChange: (event) => onChange(event.target.value) };

  return (
    <div className="field" data-path={path}>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : undefined}>{label}</label>
      {choices
        ? <select {...shared}>{!choices.some(([key]) => key === value) && <option value={value}>{value || 'Choose one'}</option>}{choices.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select>
        : isLong(original, value) ? <textarea {...shared} rows={Math.min(12, Math.max(2, Math.ceil(value.length / 80) + value.split('\n').length - 1))} /> : <input type="text" {...shared} />}
      {problem && <p className="problem" id={`${id}-problem`}>{problem}</p>}
    </div>
  );
};

const AnswerKind = ({ value, onChange, path }) => (
  <label className="field" data-path={path}>
    <span>{labelOf('type')}</span>
    <select value={value} onChange={(event) => onChange(event.target.value)}>{ANSWER_KINDS.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select>
  </label>
);

/** Only the settings that matter for the chosen kind of answer are shown. */
const isForOtherKind = (key, { type }) =>
  (key === 'options' && type !== 'choice') || (['min', 'max'].includes(key) && type !== 'number') || (key === 'placeholder' && ['choice', 'date'].includes(type));

const changeKind = (question, type) => ({ placeholder: '', ...question, type, options: question.options?.length ? question.options : ['', ''], min: question.min ?? 0, max: question.max ?? 1000000 });

/** Shows an input for every part of a text, whatever its shape. */
export const ObjectFields = ({ context, value, original, onChange, path = '' }) => {
  const isQuestion = context.id.startsWith('quote.') && path !== '';
  const set = (key, next) => onChange({ ...value, [key]: next });

  return Object.entries(value).filter(([key, item]) => !isHidden(context.id, key, item) && !(isQuestion && isForOtherKind(key, value))).map(([key, item]) => {
    const at = path ? `${path}.${key}` : key;
    const shared = { context, name: key, value: item, original: original[key], onChange: (next) => set(key, next), path: at };
    if (isQuestion && key === 'type') return value.icons ? null : <AnswerKind key={key} value={item} path={at} onChange={(type) => onChange(changeKind(value, type))} />;
    if (key === 'type') return <label className="field" key={key}><span>{labelOf(key)}</span><select value={item || 'text'} onChange={(event) => set(key, event.target.value)}>{[['text', 'Text'], ['date', 'Date']].map(([kind, text]) => <option key={kind} value={kind}>{text}</option>)}</select></label>;
    if (typeof item === 'boolean') return <label className="check" key={key} data-path={at}><input type="checkbox" checked={item} onChange={(event) => set(key, event.target.checked)} />{labelOf(key)}</label>;
    if (typeof item === 'number') return <TextField key={key} {...shared} value={String(item)} original="" onChange={(next) => set(key, Number(next.replace(/\D/g, '')))} />;
    if (typeof item === 'string') return isPicture(key) ? <PictureField key={key} label={labelOf(key)} value={item} original={original[key] ?? ''} onChange={shared.onChange} path={at} /> : <TextField key={key} {...shared} />;
    if (Array.isArray(item)) return <ListField key={key} {...shared} original={original[key] ?? []} parent={value} problem={context.problems[at]} />;
    return <fieldset className="group" key={key}><legend>{labelOf(key)}</legend><ObjectFields context={context} value={item} original={original[key] ?? {}} onChange={shared.onChange} path={at} /></fieldset>;
  });
};
