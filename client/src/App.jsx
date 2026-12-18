import { Navigate, Route, Routes } from "react-router";
import { useAuth } from "./AuthContext.jsx";
import Layout from "./components/Layout.jsx";
import Account from "./pages/Account.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import EmployeeDetail from "./pages/EmployeeDetail.jsx";
import Employees from "./pages/Employees.jsx";
import Login from "./pages/Login.jsx";
import MyOnboarding from "./pages/MyOnboarding.jsx";
import NewEmployee from "./pages/NewEmployee.jsx";
import Register from "./pages/Register.jsx";

// Each kind of user only gets their own pages. The API checks access as well,
// because anything in the browser can be changed by the person using it.
export default function App() {
  const { user, loading } = useAuth();

  if (loading) return <p className="page muted">Loading…</p>;

  if (!user) {
    return (
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        {user.role === "hr" ? (
          <>
            <Route index element={<Dashboard />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/employees/new" element={<NewEmployee />} />
            <Route path="/employees/:id" element={<EmployeeDetail />} />
          </>
        ) : (
          <Route index element={<MyOnboarding />} />
        )}
        <Route path="/account" element={<Account />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
