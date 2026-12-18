import User from "../models/User.js";
import Task from "../models/Task.js";
import Document from "../models/Document.js";
import httpError from "../utils/httpError.js";
import { checkNewAccount } from "../utils/validate.js";
import { getProgress, groupByEmployee } from "../utils/progress.js";
import { deleteUpload } from "../middleware/upload.js";
import { starterDocuments, starterTasks } from "../config/starterChecklist.js";

const DAY = 24 * 60 * 60 * 1000;

const findEmployee = async (id) => {
  // Filtering on role means HR accounts cannot be edited or deleted here.
  const employee = await User.findOne({ _id: id, role: "employee" });
  if (!employee) throw httpError(404, "Employee not found");
  return employee;
};

const getOnboarding = async (employee) => {
  const [tasks, documents] = await Promise.all([
    Task.find({ employee: employee._id }).sort({ dueDate: 1, createdAt: 1 }),
    Document.find({ employee: employee._id }).sort({ createdAt: 1 }),
  ]);
  return { employee, tasks, documents, progress: getProgress(tasks, documents) };
};

// GET /api/employees
export const listEmployees = async (req, res) => {
  const [employees, tasks, documents] = await Promise.all([
    User.find({ role: "employee" }).sort({ createdAt: -1 }).lean(),
    Task.find().select("employee completed").lean(),
    Document.find().select("employee status").lean(),
  ]);
  const tasksFor = groupByEmployee(tasks);
  const documentsFor = groupByEmployee(documents);

  res.json({
    employees: employees.map((employee) => {
      const id = String(employee._id);
      const progress = getProgress(tasksFor.get(id) ?? [], documentsFor.get(id) ?? []);
      return { ...employee, progress };
    }),
  });
};

// POST /api/employees
export const createEmployee = async (req, res) => {
  const { name, email, password, department, position, startDate, useStarterChecklist } =
    req.body ?? {};

  const problem = checkNewAccount({ name, email, password });
  if (problem) throw httpError(400, problem);

  const employee = await User.create({
    name,
    email,
    password,
    department,
    position,
    startDate: startDate || undefined,
  });

  if (useStarterChecklist === true) {
    await Promise.all([
      Task.insertMany(
        starterTasks.map(({ title, dueInDays }) => ({
          employee: employee._id,
          title,
          dueDate: new Date(employee.startDate.getTime() + dueInDays * DAY),
        }))
      ),
      Document.insertMany(starterDocuments.map((title) => ({ employee: employee._id, title }))),
    ]);
  }

  // The new user object still holds the password hash, so only the id is returned.
  res.status(201).json({ id: employee._id });
};

// GET /api/employees/:id
export const getEmployee = async (req, res) => {
  res.json(await getOnboarding(await findEmployee(req.params.id)));
};

// PUT /api/employees/:id
export const updateEmployee = async (req, res) => {
  const employee = await findEmployee(req.params.id);
  const { name, department, position, startDate } = req.body ?? {};

  // Only these fields can change, and fields that were not sent stay the same.
  const changes = { name, department, position, startDate };
  for (const [field, value] of Object.entries(changes)) {
    if (value !== undefined) employee.set(field, value);
  }
  await employee.save();
  res.json({ employee });
};

// DELETE /api/employees/:id
export const deleteEmployee = async (req, res) => {
  const employee = await findEmployee(req.params.id);
  const documents = await Document.find({ employee: employee._id }).select("+fileName");

  await Promise.all([
    Task.deleteMany({ employee: employee._id }),
    Document.deleteMany({ employee: employee._id }),
    ...documents.map((document) => deleteUpload(document.fileName)),
  ]);
  await employee.deleteOne();
  res.json({ message: "Employee deleted" });
};

// POST /api/employees/:id/tasks
export const addTask = async (req, res) => {
  const employee = await findEmployee(req.params.id);
  const { title, description, dueDate } = req.body ?? {};
  const task = await Task.create({
    employee: employee._id,
    title,
    description,
    dueDate: dueDate || null,
  });
  res.status(201).json({ task });
};

// POST /api/employees/:id/documents
export const requestDocument = async (req, res) => {
  const employee = await findEmployee(req.params.id);
  const { _id, title, status } = await Document.create({
    employee: employee._id,
    title: req.body?.title,
  });
  res.status(201).json({ document: { _id, title, status } });
};

// GET /api/onboarding (the logged-in employee's own checklist)
export const getMyOnboarding = async (req, res) => {
  res.json(await getOnboarding(req.user));
};
