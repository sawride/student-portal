import { Navigate } from "react-router-dom";
import LoginForm from "../components/LoginForm";
import { useAuthStore } from "../store/portal";
export default function LoginPage() {
  const user = useAuthStore((s) => s.user);
  const login = useAuthStore((s) => s.login);
  return user ? (
    <Navigate to="/" replace />
  ) : (
    <main className="login">
      <section className="hero">
        <strong>Кампус</strong>
        <h1>
          Студенческий
          <br />
          портал
        </h1>
        ИСТ-252т · 2 курс
      </section>
      <LoginForm onLogin={login} />
    </main>
  );
}
