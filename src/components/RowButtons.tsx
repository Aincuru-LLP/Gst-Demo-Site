export default function RowButtons({ name, onEdit, onDelete }: { name: string; onEdit?: () => void; onDelete: () => void }) {
  return (
    <span className="inline-flex gap-1">
      {onEdit && <button type="button" className="btn primary small" aria-label={`Edit ${name}`} onClick={onEdit}>✎ Edit</button>}
      <button type="button" className="btn danger small" aria-label={`Delete ${name}`} onClick={onDelete}>🗑 Delete</button>
    </span>
  );
}
