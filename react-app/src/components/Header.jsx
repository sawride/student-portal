import TabNav from "./TabNav";
import { useAuthStore } from "../store/portal";
import { Button } from "@consta/uikit/Button";
export default function Header() {
  const logout = useAuthStore((s) => s.logout);
  return (
    <header>
      <strong>Кампус</strong>
      <TabNav />
      <Button view="ghost" size="s" label="Выйти" onClick={logout} />
    </header>
  );
}
