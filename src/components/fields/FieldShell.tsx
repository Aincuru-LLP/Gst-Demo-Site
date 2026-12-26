import type { ReactNode } from 'react';
import Icon, { type IconName } from '../Icon';
import Info from '../Info';

export interface BaseField { name: string; label: string; required?: boolean; info?: string; icon?: IconName; disabled?: boolean }

export default function FieldShell({ id, label, required, info, icon, error, children }: Omit<BaseField, 'name'> & { id: string; error?: string; children: ReactNode }) {
  return (
    <div className="field">
      <div className="mb-1 flex items-center gap-1">
        {icon && <Icon name={icon} size={12} />}
        <span><label htmlFor={id}>{label}{required && <span className="req">*</span>}</label>{info && <Info text={info} />}</span>
      </div>
      {children}
      {error && <span className="err" id={`${id}-err`}>{error}</span>}
    </div>
  );
}
