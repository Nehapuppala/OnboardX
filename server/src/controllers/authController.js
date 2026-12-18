import jwt from "jsonwebtoken";
import User from "../models/User.js";
import httpError from "../utils/httpError.js";
import { checkNewAccount, isText } from "../utils/validate.js";

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });

const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// POST /api/auth/register
export const register = async (req, res) => {
  // role is not read from the request, so nobody can sign up as HR.
  const { name, email, password } = req.body ?? {};

  const problem = checkNewAccount({ name, email, password });
  if (problem) throw httpError(400, problem);

  // The unique index on email rejects duplicates, which becomes a 409 response.
  const user = await User.create({ name, email, password });
  res.status(201).json({ token: signToken(user._id), user: safeUser(user) });
};

// POST /api/auth/login
export const login = async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!isText(email) || !isText(password)) {
    throw httpError(400, "Email and password are required");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw httpError(401, "Invalid email or password");
  }
  res.json({ token: signToken(user._id), user: safeUser(user) });
};

// GET /api/auth/me
export const getMe = (req, res) => {
  res.json({ user: safeUser(req.user) });
};

// PATCH /api/auth/password
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (!isText(currentPassword) || !isText(newPassword)) {
    throw httpError(400, "Current and new passwords are required");
  }
  if (newPassword.length < 6) throw httpError(400, "Password must be at least 6 characters");

  const user = await User.findById(req.user._id).select("+password");
  // 400 rather than 401, because the login itself is still valid.
  if (!(await user.comparePassword(currentPassword))) {
    throw httpError(400, "Current password is incorrect");
  }

  user.password = newPassword;
  await user.save();
  res.json({ message: "Password changed" });
};
