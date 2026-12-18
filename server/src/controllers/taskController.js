import Task from "../models/Task.js";
import httpError from "../utils/httpError.js";

// PATCH /api/tasks/:id (employee, own tasks only)
export const setTaskCompleted = async (req, res) => {
  const completed = req.body?.completed;
  if (typeof completed !== "boolean") throw httpError(400, "completed must be true or false");

  // Including the employee in the filter means nobody can change another person's task.
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, employee: req.user._id },
    { completed, completedAt: completed ? new Date() : null },
    { returnDocument: "after" }
  );
  if (!task) throw httpError(404, "Task not found");
  res.json({ task });
};

// DELETE /api/tasks/:id (HR)
export const deleteTask = async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw httpError(404, "Task not found");
  res.json({ message: "Task deleted" });
};
