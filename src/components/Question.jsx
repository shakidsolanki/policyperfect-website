import { useId } from 'react';
import Art from './Art';
import { pages } from '../data/pages';

const Choices = ({ options, icons, value, onChange, labelId, errorId }) => (
  <div className={icons ? 'choices choices-pictures' : 'choices'} role="radiogroup" aria-labelledby={labelId} aria-describedby={errorId}>
    {options.map((label, index) => (
      <label className="choice" key={label}>
        <input type="radio" name={labelId} checked={value === label} onChange={() => onChange(label)} />
        <span>{icons?.[index] && <Art name={icons[index]} />}{label}</span>
      </label>
    ))}
  </div>
);

/** One question of a quotation form. */
const Question = ({ question, value = '', error, onChange }) => {
  const id = useId();
  const { name, label, type, placeholder, required, upper, options, icons } = question;
  const errorId = error ? `${id}-error` : undefined;
  const isNumber = type === 'number';

  const typeAnswer = (event) => {
    const typed = event.target.value;
    if (isNumber) onChange(typed.replace(/\D/g, ''));
    else onChange(upper ? typed.toUpperCase() : typed);
  };

  return (
    <div className="field" data-question={name}>
      {type === 'choice' ? (
        <>
          <p className="field-label" id={`${id}-label`}>{label}</p>
          <Choices options={options} icons={icons} value={value} onChange={onChange} labelId={`${id}-label`} errorId={errorId} />
        </>
      ) : (
        <>
          <label htmlFor={id}>{label}{!required && <span className="optional"> {pages.forms.optional}</span>}</label>
          <input id={id} type={isNumber ? 'text' : type} inputMode={isNumber ? 'numeric' : undefined} placeholder={placeholder} maxLength={isNumber ? 6 : 120} value={value} aria-invalid={Boolean(error)} aria-describedby={errorId} onChange={typeAnswer} />
        </>
      )}
      {error && <p className="field-error" id={errorId}>{error}</p>}
    </div>
  );
};

export default Question;
