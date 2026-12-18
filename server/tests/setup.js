// Runs the API against a temporary database, which is deleted after the tests.
import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before } from "node:test";
import mongoose from "mongoose";
import request from "supertest";

// Set before the app is imported, so tests never touch the real uploads folder.
process.env.UPLOAD_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "onboardx-test-"));

const { default: app } = await import("../src/app.js");
const { default: connectDB } = await import("../src/config/db.js");
const { default: User } = await import("../src/models/User.js");

export const uploadedFiles = () => fs.readdirSync(process.env.UPLOAD_DIR);

export const useTestDatabase = () => {
  const dbName = `onboardx_test_${crypto.randomBytes(6).toString("hex")}`;

  before(async () => {
    await connectDB({ dbName });
    await User.init(); // wait for the unique email index
  });

  after(async () => {
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    fs.rmSync(process.env.UPLOAD_DIR, { recursive: true, force: true });
  });
};

// Sends a request, with a token when one is given.
export const api = (method, url, token) => {
  const req = request(app)[method](`/api${url}`);
  return token ? req.set("Authorization", `Bearer ${token}`) : req;
};

export const loginAs = async (role, name) => {
  const email = `${name.toLowerCase()}@example.com`;
  const user = await User.create({ name, email, password: "secret12", role });
  const res = await api("post", "/auth/login").send({ email, password: "secret12" });
  return { id: String(user._id), email, token: res.body.token };
};
