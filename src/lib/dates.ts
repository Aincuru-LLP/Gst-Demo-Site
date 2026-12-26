export const format = (d: Date): string =>
  `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
export const today = (): string => format(new Date());
export const inDays = (n: number, from = new Date()): string => format(new Date(from.getFullYear(), from.getMonth(), from.getDate() + n));
export const now = (): string => `${today()} ${new Date().toTimeString().slice(0, 8)}`;

/** DD/MM/YYYY to a date; null when it is not a real calendar day. */
export function parse(text: string): Date | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!m) return null;
  const d = new Date(+m[3], +m[2] - 1, +m[1]);
  return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 && +m[3] > 1800 ? d : null;
}
