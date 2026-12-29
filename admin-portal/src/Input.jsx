import { useId } from 'react';

/** One labelled box of a form: text, date, list of choices or longer text. */
const Input = ({ label, problem, value, onChange, options, long = false, ...rest }) => {
  const id = useId();
  const shared = { id, value, 'aria-invalid': Boolean(problem), 'aria-describedby': problem && `${id}-problem`, onChange: (event) => onChange(event.target.value), ...rest };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {options && <select {...shared}><option value="">Choose one</option>{options.map((option) => <option key={option}>{option}</option>)}</select>}
      {long && <textarea rows={3} {...shared} />}
      {!options && !long && <input type="text" {...shared} />}
      {problem && <p className="problem" id={`${id}-problem`}>{problem}</p>}
    </div>
  );
};

export default Input;
