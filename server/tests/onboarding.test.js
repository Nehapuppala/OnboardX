import assert from "node:assert/strict";
import { before, test } from "node:test";
import { api, loginAs, uploadedFiles, useTestDatabase } from "./setup.js";
import Document from "../src/models/Document.js";
import Task from "../src/models/Task.js";

useTestDatabase();

let hr;
let asha;
let ravi;

before(async () => {
  [hr, asha, ravi] = await Promise.all([
    loginAs("hr", "Hema"),
    loginAs("employee", "Asha"),
    loginAs("employee", "Ravi"),
  ]);
});

const addDocument = async (employee) => {
  const res = await api("post", `/employees/${employee.id}/documents`, hr.token)
    .send({ title: "Government ID" })
    .expect(201);
  return res.body.document._id;
};

const uploadPdf = (id, user, content = "%PDF test") =>
  api("post", `/documents/${id}/file`, user.token).attach("file", Buffer.from(content), {
    filename: "../../id.pdf",
    contentType: "application/pdf",
  });

const review = (id, body) => api("patch", `/documents/${id}/review`, hr.token).send(body);

test("employees cannot use HR routes", async () => {
  const id = asha.id;
  const calls = [
    ["get", "/dashboard"],
    ["get", "/employees"],
    ["post", "/employees"],
    ["get", `/employees/${id}`],
    ["put", `/employees/${id}`],
    ["delete", `/employees/${id}`],
    ["post", `/employees/${id}/tasks`],
    ["post", `/employees/${id}/documents`],
    ["delete", `/tasks/${id}`],
    ["delete", `/documents/${id}`],
    ["patch", `/documents/${id}/review`],
  ];
  for (const [method, url] of calls) {
    const withToken = await api(method, url, asha.token);
    assert.equal(withToken.status, 403, `${method} ${url} as an employee`);
    const withoutToken = await api(method, url);
    assert.equal(withoutToken.status, 401, `${method} ${url} without a token`);
  }
});

test("HR creates, reads, updates and deletes an employee", async () => {
  const created = await api("post", "/employees", hr.token)
    .send({
      name: "Neel",
      email: "neel@example.com",
      password: "secret12",
      department: "Engineering",
      startDate: "2026-01-05",
      useStarterChecklist: true,
    })
    .expect(201);
  const url = `/employees/${created.body.id}`;

  const found = await api("get", url, hr.token).expect(200);
  assert.equal(found.body.employee.department, "Engineering");
  assert.equal(found.body.employee.password, undefined);
  assert.equal(found.body.tasks.length, 4);
  assert.equal(found.body.tasks[0].dueDate, "2026-01-06T00:00:00.000Z");
  assert.equal(found.body.documents.length, 3);

  const list = await api("get", "/employees", hr.token).expect(200);
  assert.ok(list.body.employees.every((e) => e.role === "employee" && !e.password));

  await api("put", url, hr.token).send({ position: "Developer", role: "hr" }).expect(200);
  const updated = await api("get", url, hr.token).expect(200);
  assert.equal(updated.body.employee.position, "Developer");
  assert.equal(updated.body.employee.department, "Engineering", "other fields stay the same");
  assert.equal(updated.body.employee.role, "employee", "role cannot be changed");
  await api("put", url, hr.token).send({ name: "" }).expect(400);
  await api("put", url, hr.token).send({ startDate: "not a date" }).expect(400);

  await api("delete", url, hr.token).expect(200);
  await api("get", url, hr.token).expect(404);
  assert.equal(await Task.countDocuments({ employee: created.body.id }), 0);
  assert.equal(await Document.countDocuments({ employee: created.body.id }), 0);
});

test("invalid ids give 400, and HR accounts cannot be deleted as employees", async () => {
  await api("get", "/employees/not-an-id", hr.token).expect(400);
  await api("delete", `/employees/${hr.id}`, hr.token).expect(404);
});

test("an employee completes their own tasks but not someone else's", async () => {
  const addTask = (body) => api("post", `/employees/${asha.id}/tasks`, hr.token).send(body);
  await addTask({ title: "" }).expect(400);
  const { body } = await addTask({ title: "Read the handbook", dueDate: "2020-01-01" }).expect(201);
  const url = `/tasks/${body.task._id}`;

  const before = await api("get", "/dashboard", hr.token).expect(200);
  assert.equal(before.body.counts.overdueTasks, 1);

  await api("patch", url, ravi.token).send({ completed: true }).expect(404);
  await api("patch", url, asha.token).send({ completed: "yes" }).expect(400);
  const done = await api("patch", url, asha.token).send({ completed: true }).expect(200);
  assert.ok(done.body.task.completedAt);

  const mine = await api("get", "/onboarding", asha.token).expect(200);
  assert.deepEqual(mine.body.progress, { done: 1, total: 1, percent: 100 });
  const theirs = await api("get", "/onboarding", ravi.token).expect(200);
  assert.equal(theirs.body.tasks.length, 0);

  const after = await api("get", "/dashboard", hr.token).expect(200);
  assert.equal(after.body.counts.overdueTasks, 0);
  assert.equal(after.body.counts.finished, 1);

  await api("delete", url, hr.token).expect(200);
  await api("delete", url, hr.token).expect(404);
});

test("a document is submitted, rejected, replaced and approved", async () => {
  const id = await addDocument(asha);
  await review(id, { status: "approved" }).expect(409);

  await uploadPdf(id, asha, "%PDF first").expect(200);
  assert.equal(uploadedFiles().length, 1);
  const dashboard = await api("get", "/dashboard", hr.token).expect(200);
  assert.equal(dashboard.body.counts.documentsToReview, 1);
  assert.equal(dashboard.body.toReview[0].employee.name, "Asha");

  await review(id, { status: "maybe" }).expect(400);
  await review(id, { status: "rejected" }).expect(400);
  await review(id, { status: "rejected", note: "Photo is blurry" }).expect(200);
  const rejected = await api("get", "/onboarding", asha.token).expect(200);
  assert.equal(rejected.body.documents[0].reviewNote, "Photo is blurry");
  assert.equal(rejected.body.documents[0].fileName, undefined);

  await uploadPdf(id, asha, "%PDF second").expect(200);
  assert.equal(uploadedFiles().length, 1, "the old file is deleted");
  await review(id, { status: "approved" }).expect(200);
  await uploadPdf(id, asha).expect(409);

  const file = await api("get", `/documents/${id}/file`, hr.token).responseType("blob").expect(200);
  assert.equal(file.body.toString(), "%PDF second");
  assert.match(file.headers["content-disposition"], /attachment; filename="Government ID\.pdf"/);

  await api("delete", `/documents/${id}`, hr.token).expect(200);
  assert.equal(uploadedFiles().length, 0);
});

test("employees cannot read or replace each other's documents", async () => {
  const id = await addDocument(asha);
  await uploadPdf(id, ravi).expect(404);
  assert.equal(uploadedFiles().length, 0, "nothing is stored");
  await uploadPdf(id, asha).expect(200);
  await api("get", `/documents/${id}/file`, ravi.token).expect(404);
  await api("get", `/documents/${id}/file`, asha.token).expect(200);
  await api("delete", `/documents/${id}`, hr.token).expect(200);
});

test("uploads must be a small PDF, PNG or JPG", async () => {
  const id = await addDocument(asha);
  const send = (contentType, size) =>
    api("post", `/documents/${id}/file`, asha.token).attach("file", Buffer.alloc(size), {
      filename: "file",
      contentType,
    });
  await send("text/html", 10).expect(400);
  const big = await send("image/png", 5 * 1024 * 1024 + 1).expect(400);
  assert.equal(big.body.message, "The file must be 5 MB or smaller");
  await api("post", `/documents/${id}/file`, asha.token).expect(400);
  assert.equal(uploadedFiles().length, 0);
});
