import { createContext, useContext, useState } from 'react';
import type { Errors, Value, Values } from './types';

export interface Form {
  v: Values; errors: Errors;
  set: (key: string, value: Value) => void;
  patch: (values: Values) => void;
  setErrors: (errors: Errors) => void;
  reset: (values?: Values) => void;
}

export function useForm(initial: Values): Form {
  const [v, setV] = useState<Values>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const patch = (values: Values) => {
    setV((old) => ({ ...old, ...values }));
    setErrors((old) => Object.fromEntries(Object.entries(old).filter(([k]) => !(k in values))));
  };
  return { v, errors, patch, setErrors, set: (key, value) => patch({ [key]: value }), reset: (values = {}) => { setV(values); setErrors({}); } };
}

export const FormContext = createContext<Form | null>(null);
export function useFormContext(): Form {
  const form = useContext(FormContext);
  if (!form) throw new Error('A field was used outside a form');
  return form;
}

/** Bring the first error into view after React has drawn it. */
export function showFirstError(): void {
  setTimeout(() => document.querySelector('.err,[role=alert]')?.scrollIntoView({ block: 'center' }), 0);
}
