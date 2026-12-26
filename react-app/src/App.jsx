import { Routes, Route, Navigate, Outlet, Link } from "react-router-dom";
import { Theme, presetGpnDefault } from "@consta/uikit/Theme";
import { useAuthStore } from "./store/portal";
import Header from "./components/Header";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import GradesList from "./components/GradesList";
import { grades } from "./data";
import Tasks from "./pages/Tasks";
function Private() {
  const user = useAuthStore((s) => s.user);
  return user ? (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
    </>
  ) : (
    <Navigate replace to="/login" />
  );
}
export default function App() {
  return (
    <Theme preset={presetGpnDefault}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<Private />}>
          <Route index element={<HomePage />} />
          <Route path="grades" element={<GradesList grades={grades} />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="tasks/:id" element={<Tasks />} />
        </Route>
        <Route
          path="*"
          element={
            <main>
              <small>404</small>
              <h1>Страница не найдена</h1>
              <Link to="/">На главную →</Link>
            </main>
          }
        />
      </Routes>
    </Theme>
  );
}
