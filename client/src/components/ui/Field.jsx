import { useId } from 'react';
import { label } from '../../utils/labels.js';

// On touch screens: larger targets, and 16px text, because iPhones zoom into fields with smaller text.
export const CONTROL =
  'w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-navy-900 shadow-xs pointer-coarse:min-h-11 pointer-coarse:text-base transition-colors placeholder:text-navy-300 hover:border-navy-300 focus:border-chart-2 focus:outline-3 focus:outline-offset-0 focus:outline-chart-2/25';

/** Labelled input, a select when options are given, or a text area when multiline, with an accessible error message. */
export default function Field({ label: caption, error, hint, options, multiline, placeholder, ...props }) {
  const id = useId();
  const message = error || hint;
  const shared = {
    id,
    'aria-invalid': Boolean(error),
    'aria-describedby': message ? `${id}-message` : undefined,
    className: `${CONTROL} ${error ? 'border-red-500' : 'border-navy-200'}`,
    ...props,
  };
  const Input = multiline ? 'textarea' : 'input';
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {caption}
      </label>
      {options ? (
        <select {...shared}>
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value ?? option} value={option.value ?? option}>{option.label ?? label(option)}</option>
          ))}
        </select>
      ) : (
        <Input placeholder={placeholder} {...shared} />
      )}
      {message && (
        <p id={`${id}-message`} className={`mt-1.5 text-xs ${error ? 'text-red-700' : 'text-navy-600'}`}>
          {message}
        </p>
      )}
    </div>
  );
}
