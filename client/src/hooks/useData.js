import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";

// Loads data when the page opens. Call reload() after changing something.
export default function useData(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    try {
      setData(await api.get(path));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [path]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, reload };
}
