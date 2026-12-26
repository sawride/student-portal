import { useEffect, useState } from "react";
import { useAuthStore, useTasksStore } from "./store/portal";

export function useStudyTasks() {
  const store = useTasksStore();
  useEffect(() => {
    store.load();
  }, [store.load]);
  return store;
}

export function useSaved(name, initial) {
  const user = useAuthStore((s) => s.user);
  const key = "campus." + (user.id ?? user.name) + "." + name;
  const [data, set] = useState(
    () => JSON.parse(localStorage.getItem(key)) ?? initial,
  );
  function save(next) {
    localStorage.setItem(key, JSON.stringify(next));
    set(next);
  }
  return [data, save];
}

export function average(list) {
  return list.length
    ? (list.reduce((sum, g) => sum + g.grade, 0) / list.length)
        .toFixed(2)
        .replace(".", ",")
    : "—";
}
export const priority = { high: "Высокий", medium: "Средний", low: "Низкий" };
export function byDate(a, b) {
  return (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31");
}
export function dateLabel(task) {
  if (!task.dueDate) return "Без срока";
  const day = new Date(task.dueDate + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const prefix =
    task.status === "done"
      ? ""
      : day < today
        ? "Просрочено · "
        : day.getTime() === today.getTime()
          ? "Сегодня · "
          : "";
  return (
    prefix +
    day.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  );
}

export function useProfile() {
  const name = useAuthStore((s) => s.user.name);
  return useSaved("profile", { name, group: "ИСТ-252т", year: 2 })[0];
}
