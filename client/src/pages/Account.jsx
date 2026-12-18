import { useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../AuthContext.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import Field from "../components/Field.jsx";
import useAction from "../hooks/useAction.js";

export default function Account() {
  const { user } = useAuth();
  const { busy, error, run } = useAction();
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    setSaved(false);
    const worked = await run(() =>
      api.patch("/auth/password", Object.fromEntries(new FormData(form)))
    );
    if (worked) form.reset();
    setSaved(worked);
  };

  return (
    <>
      <h1>Account</h1>
      <p className="muted">
        {user.name}, {user.email}
      </p>
      <section className="card narrow">
        <h2>Change password</h2>
        <form className="stack" onSubmit={handleSubmit}>
          <Field
            label="Current password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
          />
          <Field
            label="New password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            minLength={6}
            hint="At least 6 characters"
            required
          />
          <ErrorMessage>{error}</ErrorMessage>
          {saved && <p role="status">Password changed.</p>}
          <button className="button" disabled={busy}>
            Change password
          </button>
        </form>
      </section>
    </>
  );
}
