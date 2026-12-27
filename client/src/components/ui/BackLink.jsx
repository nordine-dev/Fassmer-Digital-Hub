import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BackLink({ to, children }) {
  return (
    <Link to={to} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-navy-600 pointer-coarse:min-h-11 hover:text-navy-900">
      <ArrowLeft size={16} aria-hidden="true" />
      {children}
    </Link>
  );
}
