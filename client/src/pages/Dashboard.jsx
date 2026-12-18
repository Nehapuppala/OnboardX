import { Link } from "react-router";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { formatDate } from "../dates.js";
import useData from "../hooks/useData.js";

export default function Dashboard() {
  const { data, error } = useData("/dashboard");

  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (!data) return <p className="muted">Loading…</p>;

  const { counts, toReview } = data;
  const stats = [
    ["Employees", counts.employees],
    ["Finished onboarding", counts.finished],
    ["Documents to review", counts.documentsToReview],
    ["Overdue tasks", counts.overdueTasks],
  ];

  return (
    <>
      <h1>Dashboard</h1>
      <dl className="stats">
        {stats.map(([label, value]) => (
          <div className="card" key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <section className="card">
        <h2>Documents to review</h2>
        {toReview.length === 0 ? (
          <p className="muted">Nothing is waiting for review.</p>
        ) : (
          <ul className="items">
            {toReview.map((document) => (
              <li key={document._id}>
                <span className="item-text">
                  <span>{document.title}</span>
                  <small className="muted">
                    {document.employee.name}, submitted {formatDate(document.submittedAt)}
                  </small>
                </span>
                <Link className="button secondary" to={`/employees/${document.employee._id}`}>
                  Review
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
