import { useId, useState } from 'react';
import { format, parse } from '../../lib/dates';
import { useFormContext } from '../../lib/form';
import { str } from '../../lib/validate';
import Icon from '../Icon';
import FieldShell, { type BaseField } from './FieldShell';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function DateField({ name, label, required, info, disabled, from }: BaseField & { from?: string }) {
  const id = useId();
  const { v, errors, set } = useFormContext();
  const value = str(v[name]);
  const [shown, setShown] = useState<Date | null>(null);
  const open = () => setShown(shown ? null : parse(value) ?? new Date());
  const type = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 8);
    // Typing digits puts the slashes in; deleting must not fight the user.
    set(name, raw.length < value.length ? raw : [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/'));
  };
  const y = shown?.getFullYear() ?? 0, m = shown?.getMonth() ?? 0;
  return (
    <FieldShell {...{ id, label, required, info }} error={errors[name]}>
      <div className="relative flex">
        {from && <span className="addon border-r-0" aria-hidden="true">{from}</span>}
        <input id={id} data-field={name} className={`control ${errors[name] ? 'bad' : ''}`} placeholder="DD/MM/YYYY" maxLength={10} value={value} disabled={disabled} aria-required={required} autoComplete="off" onChange={(e) => type(e.target.value)} />
        <button type="button" className="addon border-l-0" aria-label={`Open calendar for ${label}`} disabled={disabled} onClick={open}><Icon name="calendar" size={13} /></button>
        {shown && (
          <div className="absolute z-20 right-0 top-8 bg-white border border-[#ccc] shadow-lg p-2 w-60" role="group" aria-label="Calendar" onKeyDown={(e) => e.key === 'Escape' && setShown(null)}>
            <div className="flex gap-1 mb-1">
              <select aria-label="Month" className="control" value={m} onChange={(e) => setShown(new Date(y, +e.target.value, 1))}>{MONTHS.map((x, i) => <option key={x} value={i}>{x}</option>)}</select>
              <select aria-label="Year" className="control" value={y} onChange={(e) => setShown(new Date(+e.target.value, m, 1))}>{Array.from({ length: 121 }, (_, i) => new Date().getFullYear() + 20 - i).map((x) => <option key={x}>{x}</option>)}</select>
            </div>
            <div className="grid grid-cols-7 text-center">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <b key={d}>{d}</b>)}
              {Array.from({ length: new Date(y, m, 1).getDay() }, (_, i) => <span key={`x${i}`} />)}
              {Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => {
                const day = format(new Date(y, m, i + 1));
                return <button type="button" key={day} className={`h-6 hover:bg-[#dbe7f5] ${day === value ? 'bg-primary text-white' : ''}`} onClick={() => { set(name, day); setShown(null); }}>{i + 1}</button>;
              })}
            </div>
          </div>
        )}
      </div>
    </FieldShell>
  );
}
