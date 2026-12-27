import { BatteryCharging, DoorOpen, LifeBuoy, Lightbulb, RadioTower, Ship, Wrench } from 'lucide-react';
import { label } from '../../utils/labels.js';

const ICONS = {
  'Battery system': BatteryCharging,
  'Emergency lighting': Lightbulb,
  'Doors and hatches': DoorOpen,
  'Safety equipment': LifeBuoy,
  'Communication equipment': RadioTower,
  'Hull visual inspection': Ship,
};

/** A category with its icon. The text always stays, so nothing depends on the picture alone. */
export default function CategoryLabel({ category }) {
  const Icon = ICONS[category] ?? Wrench;
  return (
    <span className="inline-flex items-center gap-2">
      <Icon size={18} aria-hidden="true" className="shrink-0 text-sky-700" />
      {/* Fixed texts: columns grow to fit the longest word instead of splitting it. */}
      <span className="wrap-break-word">{label(category)}</span>
    </span>
  );
}
