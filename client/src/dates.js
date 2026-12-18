// Dates are stored as midnight UTC, so always show them in UTC.
// Otherwise they can appear as the day before in some time zones.
export const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

// The yyyy-mm-dd format used by date inputs.
export const toInputDate = (value) => new Date(value).toISOString().slice(0, 10);

export const isOverdue = (task) =>
  !task.completed && Boolean(task.dueDate) && toInputDate(task.dueDate) < toInputDate(Date.now());
