import { useState } from "react";
import { Link } from "react-router-dom";
import { useStudyTasks, useSaved, useProfile } from "../study";
import { grades } from "../data";

const timetable = [
  [
    [0, 7, 312],
    [1, 8, 207],
    [3, 6, 412],
  ],
  [
    [1, 9, 305],
    [2, 10, 208],
  ],
  [
    [0, 8, 207],
    [1, 7, 312],
    [2, 9, 305],
  ],
  [
    [1, 6, 412],
    [3, 10, 208],
  ],
  [
    [0, 10, 208],
    [2, 8, 207],
  ],
  [[1, 7, 312]],
  [],
];
const slots = ["08:30–10:00", "10:10–11:40", "12:10–13:40", "13:50–15:20"];
function shift(date, n) {
  const result = new Date(date);
  result.setDate(result.getDate() + n);
  return result;
}
const stamp = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export default function Schedule() {
  const [date, set] = useState(new Date());
  const day = (date.getDay() + 6) % 7;
  const profile = useProfile();
  const [changes, save] = useSaved("schedule", {});
  const key = stamp(date);
  const lessons =
    changes[key] ??
    timetable[day].map(([time, id, room]) => ({
      start: slots[time].split("–")[0],
      end: slots[time].split("–")[1],
      subject: grades[id].subject,
      room: String(room),
    }));
  function update(items) {
    save({
      ...changes,
      [key]: items.sort((a, b) => a.start.localeCompare(b.start)),
    });
  }
  const { tasks, error, ready } = useStudyTasks();
  const due = (d) =>
    tasks.filter((t) => t.status !== "done" && t.dueDate === stamp(d));
  return (
    <div className="study">
      <small>
        {profile.group} · {changes[key] ? "МОИ ЗАНЯТИЯ" : "УЧЕБНЫЙ ПРИМЕР"}
      </small>
      <div className="bar">
        <h1>Расписание</h1>
        <div className="buttons">
          <button
            aria-label="Предыдущая неделя"
            onClick={() => set(shift(date, -7))}
          >
            ←
          </button>
          <button onClick={() => set(new Date())}>Сегодня</button>
          <button
            aria-label="Следующая неделя"
            onClick={() => set(shift(date, 7))}
          >
            →
          </button>
        </div>
      </div>
      <div className="week">
        {timetable.map((_, i) => {
          const d = shift(date, i - day);
          return (
            <button key={i} aria-pressed={i === day} onClick={() => set(d)}>
              {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"][i]}
              <strong>{d.getDate()}</strong>
              {due(d).length > 0 && <i aria-label="Есть сроки сдачи" />}
            </button>
          );
        })}
      </div>
      <div className="grid">
        <section>
          <small>
            {date.toLocaleDateString("ru", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </small>
          <h2>Занятия</h2>
          <DayEditor key={key} lessons={lessons} update={update} />
          {changes[key] && (
            <button
              onClick={() => {
                if (confirm("Восстановить исходные занятия на эту дату?")) {
                  const copy = { ...changes };
                  delete copy[key];
                  save(copy);
                }
              }}
            >
              Вернуть исходный день
            </button>
          )}
        </section>
        <section>
          <small>МОИ ЗАДАЧИ</small>
          <h2>Сдать в этот день</h2>
          {error ||
            (!ready
              ? "Загрузка…"
              : due(date).length
                ? due(date).map((t) => (
                    <Link className="lesson" key={t.id} to={"/tasks/" + t.id}>
                      {t.title} ↗
                    </Link>
                  ))
                : "Нет незавершённых задач на эту дату.")}
          <p>
            <Link to={"/tasks?date=" + key}>Добавить задачу на эту дату →</Link>
          </p>
          <p>
            <Link to="/tasks">Все задачи →</Link>
          </p>
        </section>
      </div>
    </div>
  );
}

function DayEditor({ lessons, update }) {
  const [index, edit] = useState(null);
  const [message, warn] = useState("");
  const lesson = lessons[index];
  function change(i) {
    edit(i);
    warn("");
  }
  function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    data.subject = data.subject.trim();
    data.room = data.room.trim();
    if (!data.subject || !data.room)
      return warn("Укажите предмет и место занятия.");
    if (data.end <= data.start)
      return warn("Окончание должно быть позже начала.");
    const other = lessons.filter((_, i) => i !== index);
    if (other.some((l) => data.start < l.end && data.end > l.start))
      return warn("В это время уже есть занятие.");
    update([...other, data]);
    change(null);
  }
  return (
    <>
      {!lessons.length && <p>В этот день пар нет.</p>}
      {lessons.map((l, i) => (
        <div className="lesson" key={l.start}>
          <small>
            {l.start}–{l.end} · {l.room}
          </small>
          <h3>{l.subject}</h3>
          <div className="buttons">
            <Link to={"/notes?subject=" + encodeURIComponent(l.subject)}>
              Создать конспект ↗
            </Link>
            <button onClick={() => change(i)}>Изменить</button>
          </div>
        </div>
      ))}
      {index === null ? (
        <button className="primary" onClick={() => change(-1)}>
          Добавить занятие
        </button>
      ) : (
        <form className="edit-day" key={index} onSubmit={submit}>
          <h3>{lesson ? "Изменить занятие" : "Новое занятие"}</h3>
          <label>
            Предмет
            <input
              name="subject"
              required
              maxLength={100}
              defaultValue={lesson?.subject}
              list="subjects"
            />
          </label>
          <datalist id="subjects">
            {grades.map((g) => (
              <option key={g.subject} value={g.subject} />
            ))}
          </datalist>
          <label>
            Аудитория или место
            <input
              required
              maxLength={80}
              name="room"
              defaultValue={lesson?.room}
            />
          </label>
          <label>
            Начало
            <input
              required
              type="time"
              name="start"
              defaultValue={lesson?.start}
            />
          </label>
          <label>
            Окончание
            <input required type="time" name="end" defaultValue={lesson?.end} />
          </label>
          {message && <aside role="alert">{message}</aside>}
          <div className="buttons">
            <button className="primary">Сохранить</button>
            <button type="button" onClick={() => change(null)}>
              Отмена
            </button>
            {lesson && (
              <button
                type="button"
                onClick={() => {
                  if (confirm("Удалить занятие на эту дату?")) {
                    update(lessons.filter((_, i) => i !== index));
                    change(null);
                  }
                }}
              >
                Удалить
              </button>
            )}
          </div>
          <small>
            Изменения относятся только к выбранной дате и сохраняются в
            браузере.
          </small>
        </form>
      )}
    </>
  );
}
