export default function Steps({ step }: { step: 1 | 2 }) {
  const dot = (n: number) => `w-8 h-8 rounded-full text-white flex items-center justify-center mx-auto ${n < step ? 'bg-[#3c8f1c]' : n === step ? 'bg-[#f0a30a]' : 'bg-[#777]'}`;
  return (
    <div className="flex justify-center gap-6 text-center my-3 text-[11px]">
      <div><div className={dot(1)}>{step > 1 ? '✔' : 1}</div>User Credentials</div>
      <div><div className={dot(2)}>2</div>OTP Verification</div>
    </div>
  );
}
