import { Link } from "react-router-dom";
import { useAuthStore } from "../store/portal";
import { useStudyTasks, byDate, dateLabel, average } from "../study";
import { useSaved } from "../study";
import { grades as seed } from "../data";
import ProfileCard from "../components/ProfileCard";

export default function HomePage() {
  const [grades] = useSaved("marks", seed);
  const user = useAuthStore((s) => s.user);
  const { tasks, ready, error } = useStudyTasks();
  const done = tasks.filter((t) => t.status === "done").length;
  const next = tasks.filter((t) => t.status !== "done").sort(byDate)[0];
  return (
    <div className="study dashboard">
      <ProfileCard name={user.name} group="ИСТ-252т" />
      <div className="grid">
        <section className="spotlight">
          {error ? (
            <>
              <h2>Не удалось обновить задачи</h2>
              <Link to="/tasks">Повторить загрузку →</Link>
            </>
          ) : !ready ? (
            "Загрузка…"
          ) : next ? (
            <>
              <small>
                {next.dueDate ? "БЛИЖАЙШИЙ СРОК" : "СЛЕДУЮЩАЯ ЗАДАЧА"}　/　
                {dateLabel(next)}
              </small>
              <h2>{next.title}</h2>
              <div className="buttons">
                <Link className="start" to={"/focus?task=" + next.id}>
                  Начать фокус →
                </Link>
                <Link to={"/tasks/" + next.id}>Открыть задачу ↗</Link>
              </div>
            </>
          ) : (
            <>
              <h2>
                {tasks.length
                  ? "Все задачи выполнены"
                  : "Запланируйте первую задачу"}
              </h2>
              <Link to="/tasks">Добавить задачу →</Link>
            </>
          )}
        </section>
        <section className="summary">
          <Link to="/tasks">
            <h2>Мои задачи ↗</h2>
            {ready && !error && (
              <>
                <span>
                  Выполнено задач: {done} из {tasks.length}
                </span>
                <progress max={tasks.length || 1} value={done} />
              </>
            )}
          </Link>
          <Link to="/grades">
            Средний балл<h2>{average(grades)} из 5 ↗</h2>
          </Link>
        </section>
      </div>
      <div className="shortcuts">
        <Link to="/schedule">
          Расписание ↗<span>Пары и сроки сдачи</span>
        </Link>
        <Link to="/notes">
          Конспекты ↗<span>Записи по предметам</span>
        </Link>
        <Link to="/focus">
          Фокус ↗<span>Таймер для задач</span>
        </Link>
      </div>
    </div>
  );
}
