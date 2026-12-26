import { useEffect, useId, useRef, type ReactNode } from 'react';

type Tone = 'warning' | 'info' | 'error' | 'success' | 'plain';
const MARK: Record<Exclude<Tone, 'plain'>, [string, string]> = {
  warning: ['!', '#f0ad6e'], info: ['!', '#1b1bff'], error: ['✕', '#ef5350'], success: ['✓', '#7cc576'],
};

interface Props { title: string; tone?: Tone; children?: ReactNode; actions: ReactNode; onClose?: () => void; wide?: boolean }

export default function Modal({ title, tone = 'warning', children, actions, onClose, wide }: Props) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus();
    return () => before?.focus?.();
  }, []);
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center overflow-auto p-4 pt-16" onKeyDown={(e) => e.key === 'Escape' && onClose?.()}>
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={id} className={`bg-white shadow-xl p-5 w-full outline-none ${wide ? 'max-w-3xl' : 'max-w-md'}`}>
        {tone !== 'plain' && (
          <div aria-hidden="true" className="mx-auto mb-2 w-14 h-14 rounded-full border-4 flex items-center justify-center text-3xl font-bold" style={{ color: MARK[tone][1], borderColor: MARK[tone][1] }}>{MARK[tone][0]}</div>
        )}
        <h2 id={id} className={tone === 'plain' ? 'text-[15px] text-navy border-b border-[#ddd] pb-2 mb-3' : 'text-center text-xl font-bold text-[#555] mb-3'}>{title}</h2>
        <div className="text-[12px] leading-relaxed space-y-2">{children}</div>
        <div className={`flex gap-2 mt-5 ${tone === 'plain' ? 'justify-end' : 'justify-center'}`}>{actions}</div>
      </div>
    </div>
  );
}
