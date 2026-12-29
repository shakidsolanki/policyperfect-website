import { pages } from '../data/pages';
import { fill } from './fill';

const text = pages.forms;

const isEmpty = (value) => String(value ?? '').trim() === '';

/** Returns { question name: message } for the questions that need attention. */
export const checkAnswers = (questions, answers) => {
  const errors = {};
  questions.forEach(({ name, type, required, min, max }) => {
    const value = answers[name];
    if (isEmpty(value)) {
      if (required) errors[name] = type === 'choice' ? text.chooseError : text.fillError;
      return;
    }
    if (type === 'number' && (Number(value) < min || Number(value) > max)) errors[name] = fill(text.numberError, { min, max });
  });
  return errors;
};

/** Turns answers into the plain label and text pairs that the office reads. */
export const readableAnswers = (questions, answers) =>
  Object.fromEntries(questions.filter(({ name }) => !isEmpty(answers[name])).map(({ name, label }) => [label.replace(/\?$/, ''), answers[name]]));
