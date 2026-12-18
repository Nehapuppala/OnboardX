import jwt from "jsonwebtoken";
import User from "../models/User.js";
import httpError from "../utils/httpError.js";

// Requires a valid token and loads the user it belongs to.
export const protect = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? "").split(" ");
  if (scheme !== "Bearer" || !token) throw httpError(401, "Please log in");

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw httpError(401, "Your login has expired. Please log in again");
  }

  // Loading the user each time means a deleted account loses access immediately.
  const user = await User.findById(payload.id);
  if (!user) throw httpError(401, "This account no longer exists");

  req.user = user;
  next();
};

// Use after protect.
export const requireRole = (role) => (req, res, next) => {
  if (req.user.role !== role) throw httpError(403, "You do not have access to this");
  next();
};
