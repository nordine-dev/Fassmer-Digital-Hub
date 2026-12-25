import { label } from '../../utils/labels.js';
import { CONTROL } from './Field.jsx';

export default function FilterSelect({ label: caption, all, options, value, onChange }) {
  return (
    <select aria-label={caption} value={value ?? ''} onChange={(event) => onChange(event.target.value)} className={`${CONTROL} border-navy-200 sm:w-52`}>
      <option value="">{all}</option>
      {options.map((option) => <option key={option.value ?? option} value={option.value ?? option}>{option.label ?? label(option)}</option>)}
    </select>
  );
}
