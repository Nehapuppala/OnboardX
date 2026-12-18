import { api } from "../api.js";
import useAction from "../hooks/useAction.js";
import ErrorMessage from "./ErrorMessage.jsx";
import Field from "./Field.jsx";
import TaskInfo from "./TaskInfo.jsx";

// HR's view of an employee's tasks.
export default function HrTasks({ employeeId, tasks, onChange }) {
  const { busy, error, run } = useAction();

  const handleAdd = async (event) => {
    event.preventDefault();
    const form = event.target;
    const worked = await run(async () => {
      await api.post(`/employees/${employeeId}/tasks`, Object.fromEntries(new FormData(form)));
      await onChange();
    });
    if (worked) form.reset();
  };

  const handleDelete = (task) => {
    if (!window.confirm(`Delete the task "${task.title}"?`)) return;
    run(async () => {
      await api.delete(`/tasks/${task._id}`);
      await onChange();
    });
  };

  return (
    <section className="card">
      <h2>Tasks</h2>
      {tasks.length === 0 && <p className="muted">No tasks yet.</p>}
      <ul className="items">
        {tasks.map((task) => (
          <li key={task._id}>
            <TaskInfo task={task} />
            <span className={`badge ${task.completed ? "approved" : "requested"}`}>
              {task.completed ? "Done" : "To do"}
            </span>
            <button
              className="button quiet"
              aria-label={`Delete task ${task.title}`}
              disabled={busy}
              onClick={() => handleDelete(task)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      <form className="inline-form" onSubmit={handleAdd}>
        <Field label="New task" name="title" maxLength={200} required />
        <Field label="Details (optional)" name="description" maxLength={1000} />
        <Field label="Due date (optional)" name="dueDate" type="date" />
        <button className="button secondary" disabled={busy}>
          Add task
        </button>
      </form>
      <ErrorMessage>{error}</ErrorMessage>
    </section>
  );
}
