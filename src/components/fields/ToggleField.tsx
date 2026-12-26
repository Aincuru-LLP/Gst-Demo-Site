import { useId } from 'react';
import { useFormContext } from '../../lib/form';
import FieldShell, { type BaseField } from './FieldShell';

export default function ToggleField({ name, label, required, info, disabled, onValue, initial = false }: BaseField & { onValue?: (on: boolean) => void; initial?: boolean }) {
  const id = useId();
  const { v, errors, set } = useFormContext();
  const on = typeof v[name] === 'boolean' ? v[name] === true : initial;
  return (
    <FieldShell {...{ id, label, required, info }} error={errors[name]}>
      <span className="switch">
        <input id={id} data-field={name} type="checkbox" checked={on} disabled={disabled} onChange={(e) => { set(name, e.target.checked); onValue?.(e.target.checked); }} />
        <i aria-hidden="true">{on ? 'Yes' : 'No'}</i>
      </span>
    </FieldShell>
  );
}
