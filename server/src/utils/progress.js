// An item counts as done when its task is completed or its document is approved.
export const getProgress = (tasks, documents) => {
  const total = tasks.length + documents.length;
  const done =
    tasks.filter((task) => task.completed).length +
    documents.filter((document) => document.status === "approved").length;

  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
};

// Groups tasks or documents by the employee they belong to.
export const groupByEmployee = (items) => {
  const groups = new Map();
  for (const item of items) {
    const key = String(item.employee);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return groups;
};
