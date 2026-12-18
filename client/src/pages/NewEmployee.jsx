import { Link, useNavigate } from "react-router";
import { api } from "../api.js";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Field from "../components/Field.jsx";
import { toInputDate } from "../dates.js";
import useAction from "../hooks/useAction.js";

export default function NewEmployee() {
  const navigate = useNavigate();
  const { busy, error, run } = useAction();

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.target));
    // A ticked checkbox arrives as "on", and an unticked one is missing.
    form.useStarterChecklist = form.useStarterChecklist === "on";
    run(async () => {
      const { id } = await api.post("/employees", form);
      navigate(`/employees/${id}`);
    });
  };

  return (
    <>
      <p>
        <Link to="/employees">Back to employees</Link>
      </p>
      <h1>Add employee</h1>
      <form className="card stack narrow" onSubmit={handleSubmit}>
        <Field label="Full name" name="name" maxLength={100} required />
        <Field label="Email" name="email" type="email" autoComplete="off" required />
        <Field
          label="Temporary password"
          name="password"
          autoComplete="off"
          minLength={6}
          hint="Share this with the employee. They can change it on their Account page."
          required
        />
        <Field label="Department" name="department" maxLength={100} />
        <Field label="Position" name="position" maxLength={100} />
        <Field
          label="Start date"
          name="startDate"
          type="date"
          defaultValue={toInputDate(Date.now())}
          required
        />
        <label className="checkbox">
          <input type="checkbox" name="useStarterChecklist" defaultChecked />
          Add the starter checklist (4 tasks and 3 documents)
        </label>
        <ErrorMessage>{error}</ErrorMessage>
        <button className="button" disabled={busy}>
          {busy ? "Adding…" : "Add employee"}
        </button>
      </form>
    </>
  );
}
