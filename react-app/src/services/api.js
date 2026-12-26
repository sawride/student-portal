export async function api(path, method = "GET", body) {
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
