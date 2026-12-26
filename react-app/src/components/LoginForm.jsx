import { useState } from "react";
import { TextField } from "@consta/uikit/TextField";
import { Button } from "@consta/uikit/Button";
export default function LoginForm({ onLogin }) {
  const [login, setLogin] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (!login.trim() || !password) return setError("Заполните оба поля");
    setBusy(true);
    setError("");
    try {
      await onLogin(login.trim(), password);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit}>
      <h2>Вход в кабинет</h2>
      <TextField
        label="Логин"
        value={login}
        onChange={(v) => setLogin(v ?? "")}
      />
      <TextField
        label="Пароль"
        type="password"
        value={password}
        onChange={(v) => setPassword(v ?? "")}
      />
      {error && <aside role="alert">{error}</aside>}
      <Button
        type="submit"
        disabled={busy}
        label={busy ? "Входим…" : "Войти"}
      />
      <small>Учебный вход · demo / demo123</small>
    </form>
  );
}
