import { formatDate, isOverdue } from "../dates.js";

// The title, description and due date, shown the same way to HR and employees.
export default function TaskInfo({ task }) {
  return (
    <span className="item-text">
      <span className={task.completed ? "completed" : ""}>{task.title}</span>
      {task.description && <small className="muted">{task.description}</small>}
      {task.dueDate && (
        <small className={isOverdue(task) ? "overdue" : "muted"}>
          {isOverdue(task) ? "Overdue: " : "Due "}
          {formatDate(task.dueDate)}
        </small>
      )}
    </span>
  );
}
