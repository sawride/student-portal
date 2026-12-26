import { useState } from "react";
import { useSaved } from "../study";
export default function ProfileCard({ name, group }) {
  const [profile, save] = useSaved("profile", { name, group, year: 2 });
  const [editing, setEditing] = useState(false);
  if (editing)
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(e.currentTarget));
          if (!data.name.trim() || !data.group.trim()) return;
          save({
            name: data.name.trim(),
            group: data.group.trim(),
            year: data.year,
          });
          setEditing(false);
        }}
      >
        <h2>Мой профиль</h2>
        <label>
          ФИО
          <input
            name="name"
            required
            maxLength={100}
            pattern=".*\S.*"
            defaultValue={profile.name}
          />
        </label>
        <label>
          Группа
          <input
            name="group"
            required
            maxLength={30}
            pattern=".*\S.*"
            defaultValue={profile.group}
          />
        </label>
        <label>
          Курс
          <input
            name="year"
            type="number"
            required
            min="1"
            max="6"
            defaultValue={profile.year}
          />
        </label>
        <div className="buttons">
          <button className="primary">Сохранить</button>
          <button type="button" onClick={() => setEditing(false)}>
            Отмена
          </button>
        </div>
      </form>
    );
  return (
    <>
      <div className="bar">
        <small>
          {profile.group}　 /　 {profile.year} КУРС
        </small>
        <button onClick={() => setEditing(true)}>Изменить профиль</button>
      </div>
      <h1>{profile.name}</h1>
    </>
  );
}
