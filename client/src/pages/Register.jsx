import { Link } from "react-router";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Field from "../components/Field.jsx";
import useAction from "../hooks/useAction.js";

export default function Register() {
  const { startSession } = useAuth();
  const { busy, error, run } = useAction();

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.target));
    run(async () => startSession(await api.post("/auth/register", form)));
  };

  return (
    <main className="auth">
      <p className="brand">OnboardX</p>
      <h1>Create an employee account</h1>
      <form className="stack" onSubmit={handleSubmit}>
        <Field label="Full name" name="name" autoComplete="name" maxLength={100} required />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={6}
          hint="At least 6 characters"
          required
        />
        <ErrorMessage>{error}</ErrorMessage>
        <button className="button" disabled={busy}>
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="muted">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </main>
  );
}
