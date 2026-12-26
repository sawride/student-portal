import { useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { useSaved, useStudyTasks } from "../study";

const fresh = (minutes) => ({ minutes, left: minutes * 60, end: 0 });
export default function Focus() {
  const { tasks, error, setStatus, loading } = useStudyTasks();
  const [timer, save] = useSaved("focus", { ...fresh(25), task: "" });
  const [params, setParams] = useSearchParams();
  const target = params.get("task");
  useEffect(() => {
    if (!target || !tasks.some((t) => String(t.id) === target)) return;
    save({ ...timer, task: target });
    setParams({}, { replace: true });
  }, [target, tasks]);
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    if (!timer.end) return;
    const interval = setInterval(() => tick(Date.now()), 250);
    return () => clearInterval(interval);
  }, [timer.end]);
  const left = timer.end
    ? Math.max(0, Math.ceil((timer.end - now) / 1000))
    : timer.left;
  const selected = tasks.find((t) => String(t.id) === timer.task);
  const reset = (m) => save({ ...timer, ...fresh(m) });
  return (
    <div className="study">
      <small>САМОСТОЯТЕЛЬНАЯ РАБОТА</small>
      <h1>Фокус</h1>
      <div className="grid">
        <section className="clock">
          <div className="buttons">
            {[15, 25, 45].map((m) => (
              <button
                key={m}
                disabled={!!timer.end && left > 0}
                aria-pressed={timer.minutes === m}
                onClick={() => reset(m)}
              >
                {m} мин
              </button>
            ))}
          </div>
          <div
            className="dial"
            style={{ "--arc": (1 - left / (60 * timer.minutes)) * 360 + "deg" }}
          >
            <output>
              {[Math.floor(left / 60), left % 60]
                .map((n) => String(n).padStart(2, "0"))
                .join(":")}
            </output>
          </div>
          <p role="status">
            {!left
              ? "Готово! Время отдохнуть."
              : timer.end
                ? "Сессия идёт"
                : left === timer.minutes * 60
                  ? "Можно начинать"
                  : "На паузе"}
          </p>
          <div className="buttons">
            {left > 0 && (
              <button
                onClick={() => {
                  const time = Date.now();
                  tick(time);
                  save({
                    ...timer,
                    left,
                    end: timer.end ? 0 : time + left * 1000,
                  });
                }}
              >
                {timer.end
                  ? "Пауза"
                  : left === timer.minutes * 60
                    ? "Начать"
                    : "Продолжить"}
              </button>
            )}
            <button onClick={() => reset(timer.minutes)}>Сбросить</button>
          </div>
        </section>
        <section>
          <h2>Над чем работаем?</h2>
          <select
            aria-label="Задача"
            value={selected ? timer.task : ""}
            onChange={(e) => save({ ...timer, task: e.target.value })}
          >
            <option value="">Без привязки к задаче</option>
            {tasks
              .filter((t) => t.status !== "done" || t === selected)
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
          </select>
          {error && <aside>{error}</aside>}
          {selected && (
            <>
              <h3>{selected.title}</h3>
              <p>{selected.description}</p>
              {selected.status === "done" ? (
                <b>Выполнено</b>
              ) : (
                <button
                  className="primary"
                  disabled={loading}
                  onClick={async () => {
                    if (await setStatus(selected.id, "done"))
                      reset(timer.minutes);
                  }}
                >
                  Завершить задачу
                </button>
              )}
            </>
          )}
          <p>
            Таймер продолжит отсчёт, даже если вы откроете конспекты или
            обновите страницу.
          </p>
        </section>
      </div>
    </div>
  );
}
