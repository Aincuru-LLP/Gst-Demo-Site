import { useId } from 'react';
import { useFormContext } from '../../lib/form';

/** Several checkboxes that together make one list value. */
export default function CheckList({ name, options, off = [] }: { name: string; options: string[]; off?: string[] }) {
  const id = useId();
  const { v, errors, set } = useFormContext();
  const chosen = Array.isArray(v[name]) ? v[name] : [];
  return (
    <div data-field={name}>
      <div className="grid3">
        {options.map((o, i) => (
          <div key={o} className="flex gap-2 items-start">
            <input id={`${id}-${i}`} type="checkbox" className="mt-0.5 shrink-0" checked={chosen.includes(o)} disabled={off.includes(o)}
              onChange={(e) => set(name, e.target.checked ? [...chosen, o] : chosen.filter((x) => x !== o))} />
            <label htmlFor={`${id}-${i}`}>{o}</label>
          </div>
        ))}
      </div>
      {errors[name] && <span className="err px-3">{errors[name]}</span>}
    </div>
  );
}
