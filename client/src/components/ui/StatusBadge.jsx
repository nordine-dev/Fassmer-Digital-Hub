import { CircleAlert, CircleCheck, CircleDashed, CircleX } from 'lucide-react';

// Icon plus text, so status never depends on colour alone.
const TONES = {
  success: { icon: CircleCheck, style: 'bg-emerald-50 text-emerald-800 ring-emerald-200' },
  warning: { icon: CircleAlert, style: 'bg-amber-50 text-amber-900 ring-amber-200' },
  danger: { icon: CircleX, style: 'bg-red-50 text-red-800 ring-red-200' },
  neutral: { icon: CircleDashed, style: 'bg-navy-50 text-navy-700 ring-navy-200' },
};

export default function StatusBadge({ tone = 'neutral', wrap = false, children }) {
  const { icon: Icon, style } = TONES[tone];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${wrap ? 'max-w-44 text-left wrap-break-word' : 'whitespace-nowrap'} ${style}`}>
      <Icon size={14} aria-hidden="true" className="shrink-0" />
      {children}
    </span>
  );
}
