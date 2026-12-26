import { useState } from "react";
import { Link } from "react-router-dom";
import { average, useSaved, useProfile } from "../study";

export default function GradesList({ grades: seed }) {
  const profile = useProfile();
  const [grades, save] = useSaved("marks", seed);
  const [editing, edit] = useState(false);
  const [term, setTerm] = useState(3);
  const semesters = [...new Set(grades.map((g) => g.semester))].sort(
    (a, b) => a - b,
  );
  const subjects = (n) => grades.filter((g) => g.semester === n);
  return (
    <div className="study">
      <small>
        {profile.group}　/　{profile.year} КУРС
      </small>
      <div className="bar">
        <h1>Оценки</h1>
        <button onClick={() => edit(!editing)}>
          {editing ? "Закрыть" : "Изменить оценки"}
        </button>
      </div>
      <p>
        Личный журнал на основе учебных данных. Изменения видны только в этом
        браузере.
      </p>
      {editing && (
        <form
          key={term}
          onSubmit={(e) => {
            e.preventDefault();
            const form = new FormData(e.currentTarget);
            const next = grades.map((g, i) =>
              g.semester === term
                ? { ...g, grade: Number(form.get(String(i))) }
                : g,
            );
            const subject = form.get("subject").trim();
            if (subject)
              next.push({
                subject,
                grade: Number(form.get("grade")),
                semester: term,
              });
            save(next);
            edit(false);
          }}
        >
          <h2>Семестр {term}</h2>
          {grades.map(
            (g, i) =>
              g.semester === term && (
                <label key={i}>
                  {g.subject}
                  <select defaultValue={g.grade} name={String(i)}>
                    {[2, 3, 4, 5].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
              ),
          )}
          <label>
            Новый предмет или работа
            <input name="subject" maxLength={100} placeholder="Необязательно" />
          </label>
          <label>
            Оценка за новую работу
            <select name="grade">
              {[5, 4, 3, 2].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <div className="buttons">
            <button className="primary">Сохранить</button>
            <button type="button" onClick={() => edit(false)}>
              Отмена
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirm("Вернуть исходные оценки за все семестры?")) {
                  save(seed);
                  edit(false);
                }
              }}
            >
              Восстановить учебные данные
            </button>
          </div>
        </form>
      )}
      <div className="buttons">
        {semesters.map((n) => (
          <button key={n} aria-pressed={term === n} onClick={() => setTerm(n)}>
            {n} сем.
          </button>
        ))}
      </div>
      <div className="grid">
        <section>
          <h2>Средний балл · {average(subjects(term))}</h2>
          {subjects(term).map((g, i) => (
            <article key={i}>
              <div>
                <h3>{g.subject}</h3>
                <Link to={"/notes?subject=" + encodeURIComponent(g.subject)}>
                  Создать конспект ↗
                </Link>
              </div>
              <b>{g.grade}</b>
            </article>
          ))}
        </section>
        <section>
          <h2>Динамика по семестрам</h2>
          <div className="bars">
            {semesters.map((n) => {
              const score = average(subjects(n));
              return (
                <button
                  key={n}
                  aria-label={"Семестр " + n + ", балл " + score}
                  aria-pressed={term === n}
                  onClick={() => setTerm(n)}
                >
                  {score}
                  <span
                    style={{ height: parseFloat(score.replace(",", ".")) * 34 }}
                  />
                  {n} сем.
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
