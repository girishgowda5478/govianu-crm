export default function StatCard({ icon: Icon, label, value, note, tone = 'blue', onClick }) {
  return (
    <button type="button" className={`stat-card stat-${tone}`} onClick={onClick}>
      <span className="stat-icon">
        <Icon size={20} strokeWidth={1.9} />
      </span>
      <span className="stat-body">
        <span className="stat-label">{label}</span>
        <span className="stat-value">{value}</span>
        {note && <span className="stat-note">{note}</span>}
      </span>
    </button>
  );
}
