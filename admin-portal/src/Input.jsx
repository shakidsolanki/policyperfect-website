import { useId } from 'react';

const asOption = (option) => { const [value, text] = [option].flat(); return <option key={value} value={value}>{text ?? value}</option>; };

/** One labelled box of a form: text, date, list of choices, choices in groups or longer text. */
const Input = ({ label, problem, value, onChange, options, groups, suggestions, optional = false, long = false, ...rest }) => {
  const id = useId();
  const shared = { id, value, 'aria-invalid': Boolean(problem), 'aria-describedby': problem && `${id}-problem`, list: suggestions && `${id}-list`, onChange: (event) => onChange(event.target.value), ...rest };
  return (
    <div className="field">
      <label htmlFor={id}>{label}{optional && <span className="optional"> optional</span>}</label>
      {options && <select {...shared}>{!options.some((option) => option[0] === '') && <option value="">Choose one</option>}{options.map(asOption)}</select>}
      {groups && <select {...shared}><option value="">Choose one</option>{groups.map(([name, names]) => <optgroup label={name} key={name}>{names.map(asOption)}</optgroup>)}</select>}
      {long && <textarea rows={3} {...shared} />}
      {!options && !groups && !long && <input type="text" {...shared} />}
      {suggestions && <datalist id={`${id}-list`}>{suggestions.map((item) => <option key={item} value={item} />)}</datalist>}
      {problem && <p className="problem" id={`${id}-problem`}>{problem}</p>}
    </div>
  );
};

export default Input;
