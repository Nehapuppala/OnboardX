const LABELS = {
  requested: "Needs upload",
  submitted: "In review",
  approved: "Approved",
  rejected: "Rejected",
};

export default function StatusBadge({ status }) {
  return <span className={`badge ${status}`}>{LABELS[status]}</span>;
}
