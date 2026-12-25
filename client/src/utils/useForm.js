import { useState } from 'react';
import { readApiError } from './apiError.js';

/**
 * Form state with browser validation, server error mapping, a busy flag and a "saved" flag.
 * submit(values, { reset }) may clear the form after saving.
 */
export function useForm(initialValues, validate, submit) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const reset = () => setValues(initialValues);

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => {
      const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
      setSaved(false);
      setValues((current) => ({ ...current, [name]: value }));
      setErrors((current) => ({ ...current, [name]: '' }));
    },
  });

  const onSubmit = async (event) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    setFormError('');
    setSaved(false);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      await submit(values, { reset });
      setSaved(true);
    } catch (error) {
      const { message, fields } = readApiError(error);
      setErrors(fields);
      setFormError(message);
    } finally {
      setBusy(false);
    }
  };

  return { field, onSubmit, formError, busy, saved };
}
