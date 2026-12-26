import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { grades } from "../data";
import { useSaved } from "../study";

export default function Notes() {
  const [params] = useSearchParams();
  const [notes, save] = useSaved("notes", []);
  const [query, search] = useState("");
  const blank = {
    subject: params.get("subject") || grades[7].subject,
    title: "",
    text: "",
  };
  const [note, edit] = useState(blank);
  const visible = notes.filter((n) =>
    [n.subject, n.text, n.title]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  function submit(e) {
    e.preventDefault();
    if (!note.title.trim() || !note.text.trim()) return;
    const item = {
      ...note,
      id: note.id ?? Date.now(),
      title: note.title.trim(),
      text: note.text.trim(),
    };
    save([item, ...notes.filter((n) => n.id !== item.id)]);
    edit(blank);
    search("");
  }
  function field(key) {
    return {
      value: note[key],
      onChange: (e) => edit({ ...note, [key]: e.target.value }),
    };
  }
  return (
    <div className="study">
      <small>ЛИЧНАЯ БИБЛИОТЕКА</small>
      <h1>Конспекты</h1>
      <div className="grid">
        <form onSubmit={submit}>
          <h2>{note.id ? "Редактирование" : "Новая запись"}</h2>
          <label>
            Предмет
            <select {...field("subject")}>
              {[
                ...new Set([
                  note.subject,
                  ...grades.map((g) => g.subject),
                  ...notes.map((n) => n.subject),
                ]),
              ]
                .map((subject) => ({ subject }))
                .map((g) => (
                  <option key={g.subject}>{g.subject}</option>
                ))}
            </select>
          </label>
          <input
            aria-label="Тема"
            placeholder="Тема занятия"
            maxLength={120}
            {...field("title")}
          />
          <textarea
            aria-label="Текст конспекта"
            rows={7}
            placeholder="Основные мысли, формулы, вопросы…"
            {...field("text")}
          />
          <div className="buttons">
            <button
              className="primary"
              disabled={!note.title.trim() || !note.text.trim()}
            >
              Сохранить
            </button>
            {note.id && (
              <>
                <button type="button" onClick={() => edit(blank)}>
                  Отмена
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm("Удалить этот конспект?")) {
                      save(notes.filter((n) => n.id !== note.id));
                      edit(blank);
                    }
                  }}
                >
                  Удалить
                </button>
              </>
            )}
          </div>
          <small>Записи сохраняются в этом браузере.</small>
        </form>
        <section>
          <h2>Мои записи · {notes.length}</h2>
          <input
            type="search"
            aria-label="Поиск"
            placeholder="Найти по теме, тексту или предмету"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {!visible.length && (
            <p>
              {notes.length
                ? "Совпадений нет."
                : "Здесь появятся сохранённые конспекты."}
            </p>
          )}
          {visible.map((n) => (
            <button
              className="entry"
              key={n.id}
              onClick={() => {
                if (
                  (note.title || note.text) &&
                  !notes.includes(note) &&
                  !confirm("Открыть запись и сбросить несохранённые изменения?")
                )
                  return;
                edit(n);
                window.scrollTo(0, 0);
              }}
            >
              <small>{n.subject}</small>
              <h3>{n.title}</h3>
              {n.text.slice(0, 90)}
            </button>
          ))}
        </section>
      </div>
    </div>
  );
}
