import { RESTRICTED } from '../data/hsn';

export default function RestrictedGoods() {
  return (
    <table className="table text-[11px]"><thead><tr><th>S.No.</th><th>Tariff item, subheading, heading or Chapter</th><th>Description</th></tr></thead>
      <tbody>{RESTRICTED.map(([item, text], i) => <tr key={item}><td>{i + 1}.</td><td>{item}</td><td>{text}</td></tr>)}</tbody></table>
  );
}
