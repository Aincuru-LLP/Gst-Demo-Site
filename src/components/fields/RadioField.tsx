import { useId } from 'react';
import { useFormContext } from '../../lib/form';
import Info from '../Info';
import type { BaseField } from './FieldShell';

export default function RadioField({ name, label, required, info, disabled, options = ['Yes', 'No'], onValue }: BaseField & { options?: string[]; onValue?: (value: string) => void }) {
  const id = useId();
  const { v, errors, set } = useFormContext();
  return (
    <fieldset className="field" data-field={name}>
      <legend className="!px-0 !pt-0 mb-1">{label}{required && <span className="req">*</span>}</legend>
      <div className="flex gap-5 flex-wrap items-center">
        {options.map((o, i) => (
          <span key={o} className="inline-flex gap-1.5 items-center">
            <input id={`${id}-${i}`} type="radio" name={id} value={o} checked={v[name] === o} disabled={disabled} onChange={() => { set(name, o); onValue?.(o); }} />
            <label htmlFor={`${id}-${i}`}>{o}</label>
          </span>
        ))}
        {info && <Info text={info} />}
      </div>
      {errors[name] && <span className="err">{errors[name]}</span>}
    </fieldset>
  );
}
