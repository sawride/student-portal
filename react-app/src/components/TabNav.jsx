import { NavLink } from "react-router-dom";
export default function TabNav() {
  return (
    <nav>
      <NavLink to="/">Профиль</NavLink>
      <NavLink to="/grades">Оценки</NavLink>
      <NavLink to="/tasks">Задачи</NavLink>
      <NavLink to="/schedule">Расписание</NavLink>
      <NavLink to="/notes">Конспекты</NavLink>
      <NavLink to="/focus">Фокус</NavLink>
    </nav>
  );
}
