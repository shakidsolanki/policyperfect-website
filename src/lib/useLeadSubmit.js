import { useRef, useState } from 'react';
import { pages } from '../data/pages';
import { saveLead } from './leads';
import { isValidMobile } from './mobile';

// The database refuses these in a name as well (see firestore.rules).
const LINK = /https?:|www\.|[<>]/i;

const findErrors = ({ name, mobile }) => {
  const errors = {};
  if (name.trim().length < 2 || LINK.test(name)) errors.name = pages.forms.nameError;
  if (!isValidMobile(mobile)) errors.mobile = pages.forms.mobileError;
  return errors;
};

/** Name, mobile, validation and saving, shared by every form on the site. */
export const useLeadSubmit = () => {
  const formRef = useRef(null);
  const [values, setValues] = useState({ name: '', mobile: '', message: '', website: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');

  const change = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const submit = async (lead) => {
    const found = findErrors(values);
    setErrors(found);
    const firstError = Object.keys(found)[0];
    if (firstError) {
      formRef.current.elements[firstError].focus();
      return;
    }
    // People never see this field. Only automated spam fills it in.
    if (values.website) {
      setStatus('sent');
      return;
    }
    setStatus('sending');
    try {
      await saveLead({ ...lead, name: values.name, mobile: values.mobile, message: values.message });
      setStatus('sent');
    } catch (error) {
      console.error('Lead was not saved:', error);
      setStatus('failed');
    }
  };

  return { formRef, values, errors, status, change, submit };
};
