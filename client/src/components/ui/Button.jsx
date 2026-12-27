import { Link } from 'react-router-dom';

const VARIANTS = {
  primary: 'border-transparent bg-chart-1 text-white shadow-sm not-disabled:hover:bg-navy-800',
  secondary: 'border-navy-200 bg-white text-navy-800 shadow-xs not-disabled:hover:border-navy-300 not-disabled:hover:bg-navy-50',
  danger: 'border-transparent bg-red-700 text-white shadow-sm not-disabled:hover:bg-red-800',
};

/** Renders a link when "to" is given, otherwise a button. */
export default function Button({ variant = 'primary', className = '', ...props }) {
  const Component = props.to ? Link : 'button';
  return (
    <Component
      {...(!props.to && { type: 'button' })}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4.5 py-2.5 text-center text-sm font-semibold transition-colors pointer-coarse:min-h-11 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
