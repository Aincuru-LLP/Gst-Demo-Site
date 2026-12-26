import { useState } from 'react';
import { TextField } from '../components/fields';
import Layout from '../components/Layout';
import { FormContext, useForm } from '../lib/form';
import { getDb } from '../lib/store';
import type { Application } from '../lib/types';
import { str } from '../lib/validate';

export default function TrackStatus() {
  const form = useForm({});
  const [found, setFound] = useState<Application | null>(null);
  const search = () => {
    const ref = str(form.v.ref).trim().toUpperCase();
    const hit = getDb().apps.find((a) => ref && (a.arn === ref || a.trn === ref)) ?? null;
    setFound(hit);
    form.setErrors(hit ? {} : { ref: 'Enter valid ARN or TRN' });
  };
  return (
    <Layout crumbs={[['Home', '/'], ['Track Application Status']]}>
      <h1 className="text-[15px] mb-3">Track Application Status</h1>
      <FormContext value={form}><div className="max-w-sm"><TextField name="ref" label="ARN / TRN" required mode="upper" maxLength={20} /></div></FormContext>
      <button type="button" className="btn primary mt-3" onClick={search}>Search</button>
      {found && <table className="table boxed mt-5"><thead><tr>{['TRN', 'ARN', 'Legal Name', 'Form No.', 'Submission / last change', 'Status'].map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody><tr><td>{found.trn}</td><td>{found.arn || 'NA'}</td><td>{found.legalName}</td><td>{found.kind === 'master' ? '-' : 'GST REG-01'}</td><td>{found.modified}</td><td>{found.status}</td></tr></tbody></table>}
    </Layout>
  );
}
