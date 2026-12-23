import { useState } from 'react';
import { readApiError } from './apiError.js';

/** Form state with browser validation, server error mapping and a busy flag. */
export function useForm(initialValues, validate, submit) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => {
      const { value } = event.target;
      setValues((current) => ({ ...current, [name]: value }));
      setErrors((current) => ({ ...current, [name]: '' }));
    },
  });

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      await submit(values);
    } catch (error) {
      const { message, fields } = readApiError(error);
      setErrors(fields);
      setFormError(message);
    } finally {
      setBusy(false);
    }
  };

  return { field, onSubmit, formError, busy };
}
