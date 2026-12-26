import { useId } from 'react';
import { useFormContext } from '../../lib/form';
import { str } from '../../lib/validate';
import FieldShell, { type BaseField } from './FieldShell';

interface Props extends BaseField { options: string[]; off?: string[]; onValue?: (value: string) => void }

export default function SelectField({ name, label, required, info, icon, disabled, options, off = [], onValue }: Props) {
  const id = useId();
  const { v, errors, set } = useFormContext();
  const value = str(v[name]);
  return (
    <FieldShell {...{ id, label, required, info, icon }} error={errors[name]}>
      <select id={id} data-field={name} className={`control ${errors[name] ? 'bad' : ''}`} value={options.includes(value) ? value : ''} disabled={disabled} aria-required={required} aria-invalid={!!errors[name]}
        onChange={(e) => { set(name, e.target.value); onValue?.(e.target.value); }}>
        <option value="">Select</option>
        {options.map((o) => <option key={o} value={o} disabled={off.includes(o)}>{o}</option>)}
      </select>
    </FieldShell>
  );
}
