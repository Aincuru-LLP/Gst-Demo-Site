import DemoHint from './DemoHint';

/** A picture-like code for the demo. It protects nothing. */
export default function Captcha({ code, onRefresh }: { code: string; onRefresh: () => void }) {
  return (
    <>
      <div className="flex items-center gap-2 my-2">
        <svg width="140" height="38" role="img" aria-label="CAPTCHA image" style={{ background: 'repeating-linear-gradient(0deg,#0003 0 1px,transparent 1px 6px),repeating-linear-gradient(90deg,#0003 0 1px,transparent 1px 6px),#ccc' }}>
          {[...code].map((c, i) => <text key={i} x={10 + i * 21} y={27} fontSize="25" fontWeight="bold" fontFamily="Arial" transform={`rotate(${((Number(c) * 7) % 26) - 13} ${18 + i * 21} 20)`}>{c}</text>)}
          <line x1="0" y1="30" x2="140" y2="8" stroke="red" strokeWidth="2" />
        </svg>
        <button type="button" className="addon" aria-label="Refresh CAPTCHA" onClick={onRefresh}>⟳</button>
      </div>
      <DemoHint>the characters are <b data-testid="demo-captcha">{code}</b></DemoHint>
    </>
  );
}
export const newCaptcha = (): string => String(Math.floor(100000 + Math.random() * 900000));
