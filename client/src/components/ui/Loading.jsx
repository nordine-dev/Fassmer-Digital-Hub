import { LoaderCircle } from 'lucide-react';

export default function Loading({ label = 'Wird geladen' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-sm text-navy-600">
      <LoaderCircle size={20} className="animate-spin" aria-hidden="true" />
      {label}
    </div>
  );
}
