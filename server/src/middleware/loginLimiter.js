const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

// Kept in memory, so the counts are cleared when the server restarts.
const loginAttempts = new Map();

const removeExpired = (now) => {
  for (const [key, record] of loginAttempts) {
    if (now >= record.resetAt) loginAttempts.delete(key);
  }
};

// Counts attempts for each email from each address. Using the address alone would let
// someone reset the count by logging in to their own account, and would lock out
// everyone who shares an office network.
const loginLimiter = (req, res, next) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const key = `${req.ip} ${email}`;
  const now = Date.now();
  removeExpired(now);

  const record = loginAttempts.get(key);
  if (!record) {
    loginAttempts.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else if (record.count >= LOGIN_MAX_ATTEMPTS) {
    res.set("Retry-After", String(Math.ceil((record.resetAt - now) / 1000)));
    return res.status(429).json({ message: "Too many login attempts. Please try again later." });
  } else {
    record.count += 1;
  }

  // A successful login clears the count for this email.
  res.on("finish", () => {
    if (res.statusCode < 400) loginAttempts.delete(key);
  });
  next();
};

export default loginLimiter;
