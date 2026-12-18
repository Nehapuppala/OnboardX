// Creates an HR account, because nobody can register as HR in the app.
// Usage: set HR_NAME, HR_EMAIL and HR_PASSWORD in .env, then run: npm run create-hr
import "dotenv/config";
import mongoose from "mongoose";
import checkEnv from "../config/env.js";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import { checkNewAccount } from "../utils/validate.js";

checkEnv();

const account = {
  name: process.env.HR_NAME,
  email: process.env.HR_EMAIL,
  password: process.env.HR_PASSWORD,
};

const problem = checkNewAccount(account);
if (problem) {
  console.error(`${problem}. Set HR_NAME, HR_EMAIL and HR_PASSWORD in server/.env`);
  process.exit(1);
}

await connectDB();
try {
  await User.create({ ...account, role: "hr" });
  console.log(`HR account created: ${account.email}`);
} catch (error) {
  console.error(error.code === 11000 ? "That email is already in use" : error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
