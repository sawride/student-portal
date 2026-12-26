import { create } from "zustand";
import { api } from "../services/api";
export const useAuthStore = create((set) => ({
  user: JSON.parse(sessionStorage.getItem("portalUser") || "null"),
  async login(login, password) {
    const { user } = await api("/login", "POST", { login, password });
    sessionStorage.setItem("portalUser", JSON.stringify(user));
    set({ user });
  },
  logout() {
    sessionStorage.removeItem("portalUser");
    set({ user: null });
  },
}));
export const useTasksStore = create((set, get) => {
  async function run(fn) {
    if (get().loading) return false;
    set({ loading: true, error: "" });
    try {
      await fn();
      return true;
    } catch (e) {
      set({ error: e.message });
      return false;
    } finally {
      set({ loading: false });
    }
  }
  return {
    tasks: [],
    loading: false,
    error: "",
    ready: false,
    load: () =>
      run(async () => set({ tasks: await api("/tasks"), ready: true })),
    add: (body) =>
      run(async () => {
        const t = await api("/tasks", "POST", body);
        set((s) => ({ tasks: [t, ...s.tasks] }));
      }),
    remove: (id) =>
      run(async () => {
        await api("/tasks/" + id, "DELETE");
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
      }),
    setStatus: (id, status) =>
      run(async () => {
        const item = await api("/tasks/" + id, "PATCH", { status });
        set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? item : t)) }));
      }),
  };
});
