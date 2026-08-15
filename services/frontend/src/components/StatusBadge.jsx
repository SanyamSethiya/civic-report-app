const LABELS = {
  pending: "Pending",
  in_progress: "In progress",
  resolved: "Resolved",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`status-pill ${status}`}>
      <span className={`status-dot ${status}`}></span>
      {LABELS[status] || status}
    </span>
  );
}
