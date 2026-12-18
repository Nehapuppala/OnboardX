export const isText = (value) => typeof value === "string" && value.trim() !== "";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns an error message, or null when the details are valid.
export const checkNewAccount = ({ name, email, password }) => {
  if (!isText(name) || !isText(email) || !isText(password)) {
    return "Name, email and password are required";
  }
  if (!EMAIL_PATTERN.test(email.trim())) return "Invalid email format";
  if (password.length < 6) return "Password must be at least 6 characters";
  return null;
};
