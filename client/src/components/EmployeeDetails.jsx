import { useState } from "react";
import { api } from "../api.js";
import { formatDate, toInputDate } from "../dates.js";
import useAction from "../hooks/useAction.js";
import ErrorMessage from "./ErrorMessage.jsx";
import Field from "./Field.jsx";

// Shows the employee's details, or a form to change them.
export default function EmployeeDetails({ employee, onChange }) {
  const [editing, setEditing] = useState(false);
  const { busy, error, run } = useAction();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.target));
    const worked = await run(async () => {
      await api.put(`/employees/${employee._id}`, form);
      await onChange();
    });
    if (worked) setEditing(false);
  };

  if (!editing) {
    return (
      <section className="card">
        <div className="heading">
          <h2>Details</h2>
          <button className="button secondary" onClick={() => setEditing(true)}>
            Edit details
          </button>
        </div>
        <dl className="details">
          <dt>Email</dt>
          <dd>{employee.email}</dd>
          <dt>Department</dt>
          <dd>{employee.department || "Not set"}</dd>
          <dt>Position</dt>
          <dd>{employee.position || "Not set"}</dd>
          <dt>Start date</dt>
          <dd>{employee.startDate ? formatDate(employee.startDate) : "Not set"}</dd>
        </dl>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Edit details</h2>
      <form className="stack narrow" onSubmit={handleSubmit}>
        <Field label="Full name" name="name" defaultValue={employee.name} maxLength={100} required />
        <Field
          label="Department"
          name="department"
          defaultValue={employee.department}
          maxLength={100}
        />
        <Field label="Position" name="position" defaultValue={employee.position} maxLength={100} />
        <Field
          label="Start date"
          name="startDate"
          type="date"
          defaultValue={employee.startDate ? toInputDate(employee.startDate) : ""}
          required
        />
        <ErrorMessage>{error}</ErrorMessage>
        <div className="actions">
          <button className="button" disabled={busy}>
            Save changes
          </button>
          <button type="button" className="button quiet" onClick={() => setEditing(false)}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
