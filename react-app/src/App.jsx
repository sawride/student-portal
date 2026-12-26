import Focus from "./pages/Focus";
import Notes from "./pages/Notes";
import Schedule from "./pages/Schedule";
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
          <Route path="schedule" element={<Schedule />} />
          <Route path="notes" element={<Notes />} />
          <Route path="focus" element={<Focus />} />
          <Route index element={<HomePage />} />
          <Route path="grades" element={<GradesList grades={grades} />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="tasks/:id" element={<Tasks />} />
        </Route>
        <Route
          path="*"
          element={
            <main>
              <section className="hero">
                <small>ОШИБКА 404</small>
                <h1>Страница не найдена</h1>
                <p>Проверьте адрес или выберите раздел портала.</p>
              </section>
              <div className="shortcuts">
                <Link to="/">На главную →</Link>
                <Link to="/tasks">Мои задачи →</Link>
                <Link to="/schedule">Расписание →</Link>
              </div>
            </main>
          }
        />
      </Routes>
    </Theme>
  );
}
