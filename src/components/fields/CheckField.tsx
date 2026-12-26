import { useId } from 'react';
import { useFormContext } from '../../lib/form';
import type { BaseField } from './FieldShell';

export default function CheckField({ name, label, disabled, onValue }: BaseField & { onValue?: (on: boolean) => void }) {
  const id = useId();
  const { v, errors, set } = useFormContext();
  return (
    <div>
      <div className="flex gap-2 items-start">
        <input id={id} data-field={name} type="checkbox" className="mt-0.5 shrink-0" checked={v[name] === true} disabled={disabled} onChange={(e) => { set(name, e.target.checked); onValue?.(e.target.checked); }} />
        <label htmlFor={id}>{label}</label>
      </div>
      {errors[name] && <span className="err">{errors[name]}</span>}
    </div>
  );
}
