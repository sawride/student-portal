import { priority, byDate, dateLabel } from "../study";
import { useState, useEffect } from "react";
import { api } from "../services/api";
import {
  Link,
  useParams,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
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
  const [params] = useSearchParams();
  const [editing, edit] = useState(false);
  const [saving, busy] = useState(false);
  const [message, warn] = useState("");
  const [title, setTitle] = useState(""),
    [date, setDate] = useState(params.get("date") || ""),
    [filter, setFilter] = useState("");
  const [query, search] = useState("");
  const [description, describe] = useState("");
  const [level, setLevel] = useState("medium");
  const [order, sort] = useState("date");
  const { id } = useParams(),
    navigate = useNavigate();
  useEffect(() => {
    load();
  }, [load]);
  const item = tasks.find((t) => t.id === Number(id));
  const visible = tasks.filter(
    (t) =>
      (!filter || t.status === filter) &&
      [t.title, t.description]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const levels = Object.keys(priority);
  visible.sort(
    (a, b) =>
      Number(a.status === "done") - Number(b.status === "done") ||
      (order === "priority"
        ? levels.indexOf(a.priority) - levels.indexOf(b.priority)
        : 0) ||
      byDate(a, b),
  );
  function reset() {
    setTitle("");
    describe("");
    setLevel("medium");
    setDate("");
    edit(false);
    warn("");
  }
  useEffect(() => {
    if (!id && editing) reset();
  }, [id]);
  async function submit(e) {
    e.preventDefault();
    if (editing && item) {
      busy(true);
      try {
        await api("/tasks/" + item.id, "PATCH", {
          title: title.trim(),
          description: description.trim(),
          priority: level,
          dueDate: date || null,
        });
        reset();
        await load();
      } catch (err) {
        warn(err.message);
      } finally {
        busy(false);
      }
      return;
    }
    if (
      title.trim() &&
      (await add({
        title: title.trim(),
        description: description.trim(),
        priority: level,
        dueDate: date,
        userId: 1,
      }))
    ) {
      setTitle("");
      describe("");
      setLevel("medium");
      search("");
      setDate("");
      setFilter("");
    }
  }
  const taskForm = (
    <form onSubmit={submit}>
      <h2>{editing ? "Изменить задачу" : "Новая задача"}</h2>
      <TextField
        label="Название"
        maxLength={120}
        value={title}
        onChange={(v) => setTitle(v ?? "")}
      />
      <label>
        Описание
        <textarea
          className="query"
          rows={3}
          maxLength={1000}
          value={description}
          onChange={(e) => describe(e.target.value)}
        />
      </label>
      <label>
        Приоритет
        <select value={level} onChange={(e) => setLevel(e.target.value)}>
          {Object.entries(priority).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </label>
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
        label={editing ? "Сохранить" : "Добавить"}
        disabled={saving || loading || !title.trim()}
      />
      {message && <aside role="alert">{message}</aside>}
      {editing && (
        <Button
          type="button"
          disabled={saving}
          label="Отмена"
          view="ghost"
          onClick={reset}
        />
      )}
    </form>
  );
  return (
    <>
      <h1>Мои задачи</h1>
      {loading && <p role="status">Загрузка…</p>}
      {error && (
        <aside role="alert">
          {error} <Button size="s" label="Повторить загрузку" onClick={load} />
        </aside>
      )}
      {id && editing ? (
        taskForm
      ) : id ? (
        <section>
          <Link to="/tasks">← Все задачи</Link>
          {item ? (
            <>
              <h2>{item.title}</h2>
              <p>{item.description}</p>
              <p>
                {dateLabel(item)} · {priority[item.priority]} приоритет ·{" "}
                {labels[item.status]}
              </p>
              {item.status !== "done" && (
                <p>
                  <Link to={"/focus?task=" + item.id}>Начать фокус →</Link>
                </p>
              )}
              <nav>
                <Button
                  view="secondary"
                  disabled={loading}
                  label="Изменить"
                  onClick={() => {
                    setTitle(item.title);
                    describe(item.description || "");
                    setLevel(item.priority);
                    setDate(item.dueDate || "");
                    edit(true);
                  }}
                />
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
            <input
              className="query"
              type="search"
              aria-label="Найти задачу"
              placeholder="Найти задачу"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <div className="filters">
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
              <select
                aria-label="Сортировка"
                value={order}
                onChange={(e) => sort(e.target.value)}
              >
                <option value="date">По сроку</option>
                <option value="priority">По приоритету</option>
              </select>
            </div>
            {visible.map((t) => (
              <article key={t.id}>
                <Link to={"/tasks/" + t.id}>
                  {t.title}
                  <br />
                  <small>
                    {dateLabel(t)} · {priority[t.priority]} приоритет
                  </small>
                </Link>
                <div>
                  <b>{labels[t.status]}</b>
                  {t.status !== "done" && (
                    <Link className="timer-link" to={"/focus?task=" + t.id}>
                      Фокус ↗
                    </Link>
                  )}
                </div>
              </article>
            ))}
            {ready && !visible.length && (
              <p>
                {tasks.length
                  ? "Ничего не найдено. Измените запрос или статус."
                  : "Задач пока нет. Добавьте первую работу."}
              </p>
            )}
          </section>
          {taskForm}
        </div>
      )}
    </>
  );
}
