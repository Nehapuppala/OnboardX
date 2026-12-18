import { useState } from "react";

// Runs a save, upload or delete, and keeps track of its error and busy state.
// run() returns true when the action worked.
export default function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, run };
}
