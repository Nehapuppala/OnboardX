import { NavLink, Outlet } from "react-router";
import { useAuth } from "../AuthContext.jsx";

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <>
      <header className="topbar">
        <span className="brand">OnboardX</span>
        <nav aria-label="Main">
          <NavLink to="/" end>
            {user.role === "hr" ? "Dashboard" : "My onboarding"}
          </NavLink>
          {user.role === "hr" && <NavLink to="/employees">Employees</NavLink>}
          <NavLink to="/account">Account</NavLink>
        </nav>
        <span className="topbar-user">{user.name}</span>
        <button className="button quiet" onClick={logout}>
          Log out
        </button>
      </header>
      <main className="page">
        <Outlet />
      </main>
    </>
  );
}
