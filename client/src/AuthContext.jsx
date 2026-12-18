import { createContext, useContext, useEffect, useState } from "react";
import { api, clearToken, getToken, saveToken, setLoginExpiredHandler } from "./api.js";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  const logout = () => {
    clearToken();
    setUser(null);
  };

  // Used by both the login and register pages.
  const startSession = ({ token, user }) => {
    saveToken(token);
    setUser(user);
  };

  // After a page refresh, use the saved token to find out who is logged in.
  useEffect(() => {
    setLoginExpiredHandler(logout);
    if (!getToken()) return;
    api
      .get("/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return <AuthContext value={{ user, loading, startSession, logout }}>{children}</AuthContext>;
}
