import { NavLink } from "react-router-dom";
export default function TabNav() {
  return (
    <nav>
      <NavLink to="/">Профиль</NavLink>
      <NavLink to="/grades">Оценки</NavLink>
      <NavLink to="/tasks">Задачи</NavLink>
    </nav>
  );
}
