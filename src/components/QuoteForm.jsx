import { useState } from 'react';
import { Consent, ContactFields, LeadSent, SendFailed } from './LeadParts';
import Question from './Question';
import { pages } from '../data/pages';
import { quoteForms } from '../data/quoteForms';
import { checkAnswers, readableAnswers } from '../lib/answers';
import { fill } from '../lib/fill';
import { useLeadSubmit } from '../lib/useLeadSubmit';

const text = pages.forms;

/** One short card: one or two questions about the insurance, then name and mobile number. */
const QuoteForm = ({ product }) => {
  const { questions } = quoteForms[product.slug];
  const { formRef, values, errors: contactErrors, status, change, submit } = useLeadSubmit();
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});

  if (status === 'sent') return <LeadSent values={values} />;

  const details = readableAnswers(questions, answers);

  const onSubmit = (event) => {
    event.preventDefault();
    const found = checkAnswers(questions, answers);
    setErrors(found);
    const firstError = Object.keys(found)[0];
    if (firstError) formRef.current.querySelector(`[data-question="${CSS.escape(firstError)}"] input`)?.focus();
    else submit({ type: 'quote', product: product.name, details });
  };

  const answer = (name, value) => {
    setAnswers((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  return (
    <form className="form quote-form" id="quote" noValidate ref={formRef} onSubmit={onSubmit}>
      <h2>{fill(text.quoteTitle, { insurance: product.name.toLowerCase().replace('ulip', 'ULIP') })}</h2>
      {questions.map((question) => (
        <Question key={question.name} question={question} value={answers[question.name]} error={errors[question.name]} onChange={(value) => answer(question.name, value)} />
      ))}
      <ContactFields values={values} errors={contactErrors} change={change} />
      {status === 'failed' && <SendFailed values={values} product={product.name} details={details} />}
      <button className="button button-gold" type="submit" disabled={status === 'sending'}>{status === 'sending' ? text.sending : text.send}</button>
      <Consent />
    </form>
  );
};

export default QuoteForm;
