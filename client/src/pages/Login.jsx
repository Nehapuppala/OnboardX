import { Link } from "react-router";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Field from "../components/Field.jsx";
import useAction from "../hooks/useAction.js";

export default function Login() {
  const { startSession } = useAuth();
  const { busy, error, run } = useAction();

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.target));
    run(async () => startSession(await api.post("/auth/login", form)));
  };

  return (
    <main className="auth">
      <p className="brand">OnboardX</p>
      <h1>Log in</h1>
      <form className="stack" onSubmit={handleSubmit}>
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <ErrorMessage>{error}</ErrorMessage>
        <button className="button" disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>
      <p className="muted">
        New here? <Link to="/register">Create an account</Link>
      </p>
    </main>
  );
}
