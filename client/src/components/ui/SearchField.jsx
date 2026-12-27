import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CONTROL } from './Field.jsx';

/**
 * Search box whose text also lives in the page address. The address follows with a delay,
 * so the box keeps its own text: otherwise slow devices lose letters while typing.
 */
export default function SearchField({ label, placeholder, value, onChange }) {
  const [text, setText] = useState(value);
  const sent = useRef([]); // reported texts that have not come back through the address yet

  useEffect(() => {
    const index = sent.current.lastIndexOf(value);
    if (index >= 0) sent.current.splice(0, index + 1);
    // Not typed here: filters were reset, or the browser went back.
    else setText(value);
  }, [value]);

  const change = (event) => {
    setText(event.target.value);
    sent.current.push(event.target.value);
    onChange(event.target.value);
  };
  return (
    <div className="relative min-w-full flex-1 sm:min-w-60">
      <Search size={16} aria-hidden="true" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy-600" />
      <input type="search" aria-label={label} placeholder={placeholder} maxLength={100} value={text} onChange={change} className={`${CONTROL} border-navy-200 pl-10`} />
    </div>
  );
}
