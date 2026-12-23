import { CircleAlert } from 'lucide-react';

export default function Alert({ children, action }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
      <CircleAlert size={18} aria-hidden="true" className="shrink-0" />
      <span className="flex-1">{children}</span>
      {action}
    </div>
  );
}
