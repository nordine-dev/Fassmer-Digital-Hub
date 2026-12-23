import { Link } from 'react-router-dom';

const VARIANTS = {
  primary: 'bg-navy-800 text-white hover:bg-navy-700',
  secondary: 'border border-navy-200 bg-white text-navy-800 hover:bg-navy-50',
  danger: 'bg-red-700 text-white hover:bg-red-800',
};

/** Renders a link when "to" is given, otherwise a button. */
export default function Button({ variant = 'primary', className = '', ...props }) {
  const Component = props.to ? Link : 'button';
  return (
    <Component
      {...(!props.to && { type: 'button' })}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
