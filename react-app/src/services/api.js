export async function api(path, method = "GET", body) {
  if (window.CAMPUS_DEMO) return offline(path, method, body);
  const res = await fetch("http://localhost:3001" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(6000),
  }).catch(() => {
    throw Error(
      "Сервер недоступен. Проверьте подключение и повторите попытку.",
    );
  });
  if (!res.ok)
    throw Error(
      res.status === 401
        ? "Проверьте логин и пароль"
        : "Ошибка запроса: " + res.status,
    );
  return res.status === 204 ? null : res.json();
}

function offline(path, method, body) {
  if (path === "/login") {
    if (body.login !== "demo" || body.password !== "demo123")
      throw Error("Проверьте логин и пароль");
    return { user: { id: 1, name: "Гаврин Данил Дмитриевич" } };
  }
  const key = "campus.offline.tasks";
  let tasks = JSON.parse(localStorage.getItem(key)) ?? [...window.CAMPUS_DEMO];
  if (method === "GET") return tasks;
  const id = Number(path.split("/").pop());
  let result;
  if (method === "POST") {
    result = {
      priority: "medium",
      description: "",
      ...body,
      id: Date.now(),
      status: "todo",
    };
    tasks.unshift(result);
  } else if (method === "DELETE") tasks = tasks.filter((t) => t.id !== id);
  else if (method === "PATCH") {
    result = { ...tasks.find((t) => t.id === id), ...body };
    tasks = tasks.map((t) => (t.id === id ? result : t));
  }
  localStorage.setItem(key, JSON.stringify(tasks));
  return result;
}
