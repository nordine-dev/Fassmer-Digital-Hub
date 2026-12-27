import { useId } from 'react';

export default function Checkbox({ label, hint, error, value, ...props }) {
  const id = useId();
  const message = error || hint;
  return (
    <div className="flex items-start gap-3">
      <input id={id} type="checkbox" checked={value} aria-describedby={message ? `${id}-message` : undefined} className="mt-0.5 size-4.5 shrink-0 pointer-coarse:size-6 accent-navy-900" {...props} />
      <div>
        <label htmlFor={id} className="text-sm font-medium pointer-coarse:inline-block pointer-coarse:py-1">{label}</label>
        {message && <p id={`${id}-message`} className={`mt-0.5 text-xs ${error ? 'text-red-700' : 'text-navy-600'}`}>{message}</p>}
      </div>
    </div>
  );
}
