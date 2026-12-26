function formatDate(value) {
  return value
    ? new Date(value + "T12:00:00").toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Без срока";
}
import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Button } from "@consta/uikit/Button";
import { TextField } from "@consta/uikit/TextField";
import { useTasksStore } from "../store/portal";
import DoneCounter from "../components/DoneCounter";
const labels = {
  todo: "К выполнению",
  "in-progress": "В работе",
  done: "Готово",
};
export default function Tasks() {
  const tasks = useTasksStore((s) => s.tasks),
    loading = useTasksStore((s) => s.loading),
    error = useTasksStore((s) => s.error),
    ready = useTasksStore((s) => s.ready);
  const { load, add, remove, setStatus } = useTasksStore.getState();
  const [title, setTitle] = useState(""),
    [date, setDate] = useState(""),
    [filter, setFilter] = useState("");
  const { id } = useParams(),
    navigate = useNavigate();
  useEffect(() => {
    load();
  }, [load]);
  const item = tasks.find((t) => t.id === Number(id));
  const visible = tasks.filter((t) => !filter || t.status === filter);
  async function submit(e) {
    e.preventDefault();
    if (
      title.trim() &&
      (await add({ title: title.trim(), dueDate: date, userId: 1 }))
    ) {
      setTitle("");
      setDate("");
      setFilter("");
    }
  }
  return (
    <>
      <h1>Мои задачи</h1>
      {loading && <p role="status">Загрузка…</p>}
      {error && (
        <aside role="alert">
          {error} <Button size="s" label="Повторить загрузку" onClick={load} />
        </aside>
      )}
      {id ? (
        <section>
          <Link to="/tasks">← Все задачи</Link>
          {item ? (
            <>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <p>
                {formatDate(item.dueDate)} · {labels[item.status]}
              </p>
              <nav>
                {Object.keys(labels).map((k) => (
                  <Button
                    key={k}
                    label={labels[k]}
                    disabled={loading || item.status === k}
                    onClick={() => setStatus(item.id, k)}
                  />
                ))}
                <Button
                  view="ghost"
                  disabled={loading}
                  label="Удалить"
                  onClick={async () => {
                    if (confirm("Удалить задачу?") && (await remove(item.id)))
                      navigate("/tasks", { replace: true });
                  }}
                />
              </nav>
            </>
          ) : (
            ready && !loading && <p>Задача не найдена</p>
          )}
        </section>
      ) : (
        <div className="grid">
          <section>
            <DoneCounter tasks={tasks} onDone={setStatus} disabled={loading} />
            <p>
              <select
                aria-label="Статус"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">Все статусы</option>
                {Object.entries(labels).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </p>
            {visible.map((t) => (
              <article key={t.id}>
                <Link to={"/tasks/" + t.id}>
                  {t.title}
                  <br />
                  <small>{formatDate(t.dueDate)}</small>
                </Link>
                <b>{labels[t.status]}</b>
              </article>
            ))}
            {ready && !visible.length && <p>Задач нет</p>}
          </section>
          <form onSubmit={submit}>
            <h2>Новая задача</h2>
            <TextField
              label="Название"
              maxLength={120}
              value={title}
              onChange={(v) => setTitle(v ?? "")}
            />
            <label>
              Срок
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <Button
              type="submit"
              label="Добавить"
              disabled={loading || !title.trim()}
            />
          </form>
        </div>
      )}
    </>
  );
}
