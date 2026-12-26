import { CheckField } from '../../components/fields';
import { COMPOSITION_A } from '../../data/options';
import { useFormContext } from '../../lib/form';

export default function CompositionSection({ hasRestricted, onRefused }: { hasRestricted: boolean; onRefused: () => void }) {
  const { v, errors, patch, set } = useFormContext();
  const a = v.compCategory === 'A';
  return (
    <fieldset className="px-3 pb-3"><legend className="!px-0">Category of Registered Person<span className="req">*</span></legend>
      <p className="hint">ⓘ Restricted goods are not allowed for the “Manufacturers, other than manufacturers of such goods as may be notified by the Government for which option is not available” under Composition Opt-In</p>
      <p className="hint">ⓘ Hotel &amp; Restaurant Suppliers are included in “Suppliers making supplies referred to in clause (b) of paragraph 6 of Schedule II”</p>
      <div className="flex gap-3 mt-3">
        <span className="inline-flex gap-1 items-start"><input id="cat-a" name="compCategory" type="radio" checked={a} onChange={() => set('compCategory', 'A')} /><label htmlFor="cat-a">A</label></span>
        <div className="space-y-2">{COMPOSITION_A.map(([key, label]) => <CheckField key={key} name={key} label={label} disabled={!a}
          onValue={(on) => { if (key === 'compManufacturer' && on && hasRestricted) { set(key, false); onRefused(); } }} />)}</div>
      </div>
      <div className="flex gap-1 mt-2"><input id="cat-b" name="compCategory" type="radio" checked={v.compCategory === 'B'} onChange={() => patch({ compCategory: 'B', compManufacturer: false, compSupplier: false, compOther: false })} />
        <label htmlFor="cat-b">B Person eligible for composition levy under Section 10(2A)</label></div>
      {errors.compCategory && <span className="err">{errors.compCategory}</span>}
      <div className="mt-4"><CheckField name="compDeclare" label="I hereby declare that the aforesaid business shall abide by the conditions and restrictions specified in the Act or Rules for opting to pay tax under the composition Levy." /></div>
    </fieldset>
  );
}
