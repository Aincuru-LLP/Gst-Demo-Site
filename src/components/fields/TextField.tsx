import { useId, type ReactNode } from 'react';
import { useFormContext } from '../../lib/form';
import { str } from '../../lib/validate';
import FieldShell, { type BaseField } from './FieldShell';

interface Props extends BaseField {
  placeholder?: string; maxLength?: number; prefix?: ReactNode; suffix?: ReactNode; list?: string[]; type?: 'text' | 'password';
  /** upper: capital letters only; digits: everything else is dropped. */
  mode?: 'upper' | 'digits';
  onValue?: (value: string) => void;
}

export default function TextField({ name, label, required, info, icon, disabled, placeholder, maxLength = 99, prefix, suffix, list, type = 'text', mode, onValue }: Props) {
  const id = useId();
  const { v, errors, set } = useFormContext();
  const change = (raw: string) => {
    const value = mode === 'upper' ? raw.toUpperCase() : mode === 'digits' ? raw.replace(/\D/g, '') : raw;
    set(name, value);
    onValue?.(value);
  };
  return (
    <FieldShell {...{ id, label, required, info, icon }} error={errors[name]}>
      <div className="flex">
        {prefix && <span className="addon border-r-0" aria-hidden="true">{prefix}</span>}
        <input id={id} data-field={name} type={type} className={`control ${errors[name] ? 'bad' : ''}`} value={str(v[name])} onChange={(e) => change(e.target.value)} autoComplete="off"
          placeholder={placeholder ?? `Enter ${label}`} maxLength={maxLength} disabled={disabled} aria-required={required} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${id}-err` : undefined}
          list={list && `${id}-list`} inputMode={mode === 'digits' ? 'numeric' : undefined} />
        {suffix}
      </div>
      {list && <datalist id={`${id}-list`}>{list.map((o) => <option key={o} value={o} />)}</datalist>}
    </FieldShell>
  );
}
