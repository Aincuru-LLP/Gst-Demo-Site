import { useEffect, useState } from 'react';

/** "Resend OTP in N Seconds", then a button. */
export default function ResendOtp({ seconds, text, onResend }: { seconds: number; text: string; onResend: () => void }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return left > 0 ? <p className="text-[#c00] font-bold my-2">Resend OTP in {left} Seconds</p>
    : <button type="button" className="link my-2" onClick={() => { setLeft(seconds); onResend(); }}>{text}</button>;
}
