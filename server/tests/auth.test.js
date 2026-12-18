import assert from "node:assert/strict";
import { test } from "node:test";
import jwt from "jsonwebtoken";
import { api, loginAs, useTestDatabase } from "./setup.js";
import User from "../src/models/User.js";

useTestDatabase();

const asha = { name: "Asha", email: "Asha@Example.com", password: "secret12" };

test("register creates an employee and hides the password", async () => {
  const res = await api("post", "/auth/register").send({ ...asha, role: "hr" });
  assert.equal(res.status, 201);
  assert.ok(res.body.token);
  assert.equal(res.body.user.role, "employee", "role in the request must be ignored");
  assert.equal(res.body.user.email, "asha@example.com");
  assert.equal(res.body.user.password, undefined);

  const stored = await User.findOne({ email: "asha@example.com" }).select("+password");
  assert.match(stored.password, /^\$2/, "password must be stored as a bcrypt hash");
});

test("register rejects a duplicate email", async () => {
  const body = { ...asha, email: "twice@example.com" };
  await api("post", "/auth/register").send(body).expect(201);
  await api("post", "/auth/register").send(body).expect(409);
});

test("register rejects bad input", async () => {
  const bad = [
    undefined,
    { ...asha, name: " " },
    { ...asha, name: 5 },
    { ...asha, email: "not-an-email" },
    { ...asha, email: { $ne: null } },
    { ...asha, password: "123" },
  ];
  for (const body of bad) {
    const res = await api("post", "/auth/register").send(body);
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.ok(res.body.message);
  }
});

test("login gives the same error for a wrong email and a wrong password", async () => {
  const user = await loginAs("employee", "Ravi");
  const login = (email, password) => api("post", "/auth/login").send({ email, password });

  const wrongPassword = await login(user.email, "wrong123").expect(401);
  const wrongEmail = await login("nobody@example.com", "secret12").expect(401);
  assert.deepEqual(wrongPassword.body, wrongEmail.body);
});

test("repeated failed logins are blocked for that email only", async () => {
  const target = await loginAs("employee", "Tara");
  const other = await loginAs("employee", "Omar");
  const login = (email, password) => api("post", "/auth/login").send({ email, password });

  for (let i = 0; i < 4; i += 1) await login(target.email, "wrong123").expect(401);
  await login(other.email, "secret12").expect(200); // must not reset Tara's count
  await login(target.email.toUpperCase(), "wrong123").expect(401);

  const blocked = await login(target.email, "secret12").expect(429);
  assert.ok(Number(blocked.headers["retry-after"]) > 0);
  assert.ok(blocked.body.message);
  await login(other.email, "secret12").expect(200);
});

test("a successful login clears earlier failed attempts", async () => {
  const user = await loginAs("employee", "Lena");
  const login = (password) => api("post", "/auth/login").send({ email: user.email, password });

  for (let i = 0; i < 4; i += 1) await login("wrong123").expect(401);
  await login("secret12").expect(200);
  for (let i = 0; i < 4; i += 1) await login("wrong123").expect(401);
  await login("secret12").expect(200);
});

test("protected routes reject missing, invalid, expired and deleted-user tokens", async () => {
  const user = await loginAs("employee", "Meera");
  const expired = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: -1 });
  const forged = jwt.sign({ id: user.id }, "wrong-secret");

  await api("get", "/auth/me").expect(401);
  await api("get", "/auth/me", "nonsense").expect(401);
  await api("get", "/auth/me", expired).expect(401);
  await api("get", "/auth/me", forged).expect(401);

  await api("get", "/auth/me", user.token).expect(200);
  await User.findByIdAndDelete(user.id);
  await api("get", "/auth/me", user.token).expect(401);
});

test("a user can change their password", async () => {
  const user = await loginAs("employee", "Kiran");
  const change = (currentPassword, newPassword) =>
    api("patch", "/auth/password", user.token).send({ currentPassword, newPassword });

  await change("wrong123", "newsecret").expect(400);
  await change("secret12", "123").expect(400);
  await change("secret12", "newsecret").expect(200);

  const login = (password) => api("post", "/auth/login").send({ email: user.email, password });
  await login("secret12").expect(401);
  await login("newsecret").expect(200);
});

test("unknown routes and broken JSON return JSON errors", async () => {
  const missing = await api("get", "/nope").expect(404);
  assert.ok(missing.body.message);
  const broken = await api("post", "/auth/login").type("json").send("{bad").expect(400);
  assert.equal(broken.body.message, "Request body is not valid JSON");
});
