import { useId, useRef, useState } from 'react';
import { useFormContext } from '../../lib/form';
import { str } from '../../lib/validate';
import Modal from '../Modal';
import FieldShell, { type BaseField } from './FieldShell';

interface Props extends BaseField { maxKb: number; jpegOnly?: boolean }
const size = (kb: number) => (kb >= 1024 ? `${kb / 1024} MB` : `${kb} KB`);

export default function FileField({ name, label, required, info, disabled, maxKb, jpegOnly }: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const { v, errors, set, setErrors } = useFormContext();
  const [doubtful, setDoubtful] = useState('');
  const uploaded = str(v[name]);
  const clear = () => { if (input.current) input.current.value = ''; };
  const refuse = (message: string) => { clear(); setErrors({ ...errors, [name]: message }); };
  const take = (file?: File) => {
    if (!file) return;
    if (!(jpegOnly ? /\.jpe?g$/i : /\.(pdf|jpe?g)$/i).test(file.name)) return refuse(jpegOnly ? 'Only JPEG file format is allowed' : 'File with PDF or JPEG format is only allowed.');
    if (file.size === 0) return refuse('The document uploaded is blank. Kindly upload the document again.');
    if (file.size > maxKb * 1024) return refuse(`Maximum file size for upload is ${size(maxKb)}`);
    // The portal judges legibility itself; the demo treats names with "blur" or "unclear" as doubtful.
    if (/blur|unclear/i.test(file.name)) return setDoubtful(file.name);
    set(name, file.name);
  };
  return (
    <FieldShell {...{ id, label, required, info }} error={errors[name]}>
      <p className="hint">ⓘ {jpegOnly ? 'Only JPEG file format is allowed' : 'File with PDF or JPEG format is only allowed.'}</p>
      <p className="hint">ⓘ Maximum file size for upload is {size(maxKb)}</p>
      <input ref={input} id={id} data-field={name} type="file" className="mt-1 max-w-full" accept={jpegOnly ? '.jpg,.jpeg' : '.pdf,.jpg,.jpeg'} disabled={disabled || !!uploaded} onChange={(e) => take(e.target.files?.[0])} />
      {uploaded && (
        <div className="flex items-center gap-3 mt-2">
          <span data-testid="uploaded-file" className="text-[#337ab7] break-all">📄 {uploaded}</span>
          <button type="button" className="btn danger small" aria-label={`Delete ${label}`} onClick={() => { clear(); set(name, ''); }}>Delete</button>
        </div>
      )}
      {doubtful && (
        <Modal title="Document Upload" tone="plain" actions={<>
          <button type="button" className="btn" onClick={() => { clear(); setDoubtful(''); }}>Retry</button>
          <button type="button" className="btn primary" onClick={() => { set(name, doubtful); setDoubtful(''); }}>Continue</button>
        </>}>The uploaded document may not be clearly legible. Please click “Retry” to upload again, or click “Continue” to proceed with the current document.</Modal>
      )}
    </FieldShell>
  );
}
