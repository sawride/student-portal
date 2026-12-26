import { useEffect } from "react";
import { useTasksStore } from "../store/portal";
import { Link } from "react-router-dom";
import { useAuthStore } from "../store/portal";
import { grades } from "../data";
import ProfileCard from "../components/ProfileCard";
export default function HomePage() {
  const user = useAuthStore((s) => s.user);
  const tasks = useTasksStore((s) => s.tasks);
  const ready = useTasksStore((s) => s.ready);
  const error = useTasksStore((s) => s.error);
  const load = useTasksStore((s) => s.load);
  useEffect(() => {
    load();
  }, [load]);
  return (
    <>
      <ProfileCard name={user.name} group="ИСТ-252т" />
      <div className="grid">
        <Link to="/grades">
          <section>
            <small>УСПЕВАЕМОСТЬ ↗</small>
            <h2>
              {(grades.reduce((n, g) => n + g.grade, 0) / grades.length)
                .toFixed(2)
                .replace(".", ",")}{" "}
              из 5
            </h2>
            Оценки за четыре семестра
          </section>
        </Link>
        <Link to="/tasks">
          <section>
            <small>ПЛАНИРОВАНИЕ ↗</small>
            <h2>Мои задачи</h2>
            {error
              ? "Не удалось обновить задачи"
              : ready
                ? "Выполнено задач: " +
                  tasks.filter((t) => t.status === "done").length +
                  " из " +
                  tasks.length
                : "Загрузка…"}
          </section>
        </Link>
      </div>
    </>
  );
}
