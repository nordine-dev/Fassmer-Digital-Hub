import { Link } from 'react-router-dom';

const VARIANTS = {
  primary: 'border-navy-900 bg-navy-900 text-white enabled:hover:bg-white enabled:hover:text-navy-900 [a]:hover:bg-white [a]:hover:text-navy-900',
  secondary: 'border-navy-900 bg-white text-navy-900 enabled:hover:bg-navy-900 enabled:hover:text-white [a]:hover:bg-navy-900 [a]:hover:text-white',
  danger: 'border-red-700 bg-red-700 text-white enabled:hover:bg-white enabled:hover:text-red-700',
};

/** Renders a link when "to" is given, otherwise a button. */
export default function Button({ variant = 'primary', className = '', ...props }) {
  const Component = props.to ? Link : 'button';
  return (
    <Component
      {...(!props.to && { type: 'button' })}
      className={`inline-flex items-center justify-center gap-2 border px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
