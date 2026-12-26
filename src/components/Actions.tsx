interface Props { back: () => void; onShowList?: () => void; onAddNew?: () => void; addNewOff?: boolean; main: string; mainOff?: boolean; onMain: () => void }

/** The button row at the foot of every tab. */
export default function Actions({ back, onShowList, onAddNew, addNewOff, main, mainOff, onMain }: Props) {
  return (
    <div className="actions">
      <button type="button" className="btn" onClick={back}>Back</button>
      {onShowList && <button type="button" className="btn" onClick={onShowList}>Show List</button>}
      {onAddNew && <button type="button" className="btn primary" disabled={addNewOff} onClick={onAddNew}>Add New</button>}
      <button type="button" className="btn primary" disabled={mainOff} onClick={onMain}>{main}</button>
    </div>
  );
}
