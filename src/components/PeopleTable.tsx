import type { ReactNode } from 'react';
import type { Person } from '../lib/people';

export default function PeopleTable({ people, extra, select }: { people: Person[]; extra: { head: string; cell: (p: Person) => ReactNode }[]; select: (p: Person) => ReactNode }) {
  return (
    <div className="overflow-x-auto band">
      <table className="table"><thead><tr>{['Select', 'Sl No', 'Name', 'Citizen/ Resident of India', 'Promoter/ Partner', 'Primary Authorized Signatory', 'Designation', ...extra.map((e) => e.head)].map((h) => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{people.map((p, i) => (
          <tr key={p.key}><td>{select(p)}</td><td>{i + 1}</td><td>{p.name}</td><td>{p.citizen ? 'Yes' : 'No'}</td><td>{p.promoter ? 'Yes' : 'No'}</td><td>{p.primary ? 'Yes' : 'No'}</td><td>{p.designation}</td>{extra.map((e) => <td key={e.head}>{e.cell(p)}</td>)}</tr>
        ))}</tbody></table>
    </div>
  );
}
