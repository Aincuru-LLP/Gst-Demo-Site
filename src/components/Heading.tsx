import type { ReactNode } from 'react';
import Icon, { type IconName } from './Icon';
import Info from './Info';

/** level 3: page part; level 4: section inside it. The page's outline is what form readers use to tell equal labels apart. */
export default function Heading({ level = 3, icon, info, required, children }: { level?: 3 | 4; icon?: IconName; info?: string; required?: boolean; children: ReactNode }) {
  const Tag = level === 3 ? 'h3' : 'h4';
  return (
    <div className={level === 3 ? 'title' : 'subtitle'}>
      {icon && <Icon name={icon} size={15} />}
      <Tag>{children}{required && <span className="req">*</span>}</Tag>
      {info && <Info text={info} />}
    </div>
  );
}
