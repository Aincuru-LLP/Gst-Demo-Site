import type { ReactNode } from 'react';

/** Shows the made-up credentials next to the screens that need them. Never part of the real portal. */
export default function DemoHint({ children }: { children: ReactNode }) {
  return <aside data-testid="demo-hint" className="border border-dashed border-[#a259d9] bg-[#f8f0ff] text-[#5b2a86] p-2 my-3 text-[11px]"><b>Demo only: </b>{children}</aside>;
}
