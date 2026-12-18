import { useState } from "react";
import { Link } from "react-router";
import ErrorMessage from "../components/ErrorMessage.jsx";
import ProgressBar from "../components/ProgressBar.jsx";
import { formatDate } from "../dates.js";
import useData from "../hooks/useData.js";

export default function Employees() {
  const { data, error } = useData("/employees");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (!data) return <p className="muted">Loading…</p>;

  const term = search.trim().toLowerCase();
  const matches = data.employees.filter(({ name, email, department, progress }) => {
    if (filter === "in-progress" && progress.percent >= 100) return false;
    if (filter === "finished" && progress.percent < 100) return false;
    return [name, email, department].some((value) => value?.toLowerCase().includes(term));
  });

  return (
    <>
      <div className="heading">
        <h1>Employees</h1>
        <Link className="button" to="/employees/new">
          Add employee
        </Link>
      </div>
      <input
        type="search"
        className="search"
        placeholder="Search by name, email or department"
        aria-label="Search employees"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      <div className="filter-tabs" role="group" aria-label="Filter by progress">
        {[
          { value: "all", label: "All" },
          { value: "in-progress", label: "In progress" },
          { value: "finished", label: "Finished" },
        ].map(({ value, label }) => (
          <button
            key={value}
            className={`filter-tab${filter === value ? " active" : ""}`}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="card table-wrap">
        {matches.length === 0 ? (
          <p className="muted">
            {data.employees.length === 0 ? "No employees yet." : "No employees match your search and filter."}
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Department</th>
                <th>Start date</th>
                <th>Progress</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((employee) => (
                <tr key={employee._id}>
                  <td>
                    <Link to={`/employees/${employee._id}`}>{employee.name}</Link>
                    <small className="muted block">{employee.email}</small>
                  </td>
                  <td>{employee.department || "Not set"}</td>
                  <td>{employee.startDate ? formatDate(employee.startDate) : "Not set"}</td>
                  <td>
                    <ProgressBar progress={employee.progress} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
