import { useFormContext } from '../../lib/form';
import { str } from '../../lib/validate';
import Icon from '../Icon';

/** STD code and number side by side, stored as `${name}Std` and `${name}Number`. */
export default function StdPhoneField({ name, label, short, disabled }: { name: string; label: string; short: string; disabled?: boolean }) {
  const { v, set } = useFormContext();
  const input = (key: string, aria: string, placeholder: string, max: number, extra: string) => (
    <input data-field={key} aria-label={aria} className={`control ${extra}`} placeholder={placeholder} maxLength={max} disabled={disabled} value={str(v[key])} onChange={(e) => set(key, e.target.value.replace(/\D/g, ''))} inputMode="numeric" />
  );
  return (
    <div className="field">
      <div className="mb-1 flex items-center gap-1"><Icon name="phone" size={12} /><span>{label}</span></div>
      <div className="flex">
        {input(`${name}Std`, `${short} STD Code`, 'STD', 6, '!w-16 border-r-0')}
        {input(`${name}Number`, `${short} Number`, `Enter ${short} Number`, 10, '')}
      </div>
    </div>
  );
}
