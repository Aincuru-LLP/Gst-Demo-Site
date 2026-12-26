import type { ExistingRegistration } from '../data/demo';

const colour = (status: string) => (status === 'Approved' ? '#a9d08e' : status === 'Rejected' ? '#ff6b6b' : '#ffc000');

/** Part A, step 11: everything already mapped to the PAN. */
export default function ExistingRegistrations({ pan, rows, onCancel, onProceed }: { pan: string; rows: ExistingRegistration[]; onCancel: () => void; onProceed: () => void }) {
  const download = () => {
    const lines = [`Existing Registrations / Pending Application for Registration on PAN - ${pan}`, 'State,ARN,Date of ARN,Assigned to,Application Type,GSTIN,GSTIN Status,ARN Status',
      ...rows.map((r) => [r.state, r.arn, r.date, r.assigned, r.type, r.gstin, r.gstinStatus, `"${r.status}"`].join(','))];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: `demo-registrations-${pan}.csv` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div>
      <h2 className="bg-[#e2efda] border border-black p-2">Existing Registrations / Pending Application for Registration on PAN - {pan}</h2>
      <div className="overflow-x-auto">
        <table className="table boxed text-[11px]"><thead><tr className="bg-[#d9e1f2]">{['State', 'ARN', 'Date of ARN', 'Assigned to', 'Application Type', 'GSTIN', 'GSTIN Status', 'ARN Status and reason if applicable'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.arn} style={{ background: colour(r.status) }}>{[r.state, r.arn, r.date, r.assigned, r.type, r.gstin, r.gstinStatus, r.status].map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table>
      </div>
      <p className="my-4">You already have above registrations under GST mapped against PAN. Do you wish to proceed?</p>
      <div className="flex justify-center gap-2">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button type="button" className="btn primary" onClick={onProceed}>Proceed</button>
        <button type="button" className="btn" onClick={download}>Download</button>
      </div>
    </div>
  );
}
