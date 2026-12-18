import User from "../models/User.js";
import Task from "../models/Task.js";
import Document from "../models/Document.js";
import { getProgress, groupByEmployee } from "../utils/progress.js";

// GET /api/dashboard (HR)
export const getDashboard = async (req, res) => {
  // A task is overdue from the day after its due date.
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const [employees, tasks, documents, toReview] = await Promise.all([
    User.find({ role: "employee" }).select("_id").lean(),
    Task.find().select("employee completed dueDate").lean(),
    Document.find().select("employee status").lean(),
    Document.find({ status: "submitted" })
      .sort({ submittedAt: 1 })
      .limit(10)
      .populate("employee", "name"),
  ]);
  const tasksFor = groupByEmployee(tasks);
  const documentsFor = groupByEmployee(documents);

  const finished = employees.filter(({ _id }) => {
    const id = String(_id);
    return getProgress(tasksFor.get(id) ?? [], documentsFor.get(id) ?? []).percent === 100;
  });

  res.json({
    counts: {
      employees: employees.length,
      finished: finished.length,
      documentsToReview: documents.filter((document) => document.status === "submitted").length,
      overdueTasks: tasks.filter((t) => !t.completed && t.dueDate && t.dueDate < today).length,
    },
    toReview,
  });
};
