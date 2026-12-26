const { test, expect } = require("@playwright/test");
test("Кабинет, оценки и полный цикл задачи", async ({ page, request }) => {
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const shot = async (name) => {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: "evidence/" + name + ".png",
      fullPage: true,
    });
  };
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.goto("/grades");
  await expect(page).toHaveURL(/login$/);
  await shot("05-login");
  await page.locator("input").first().fill("demo");
  await page.locator("input[type=password]").fill("invalid");
  await click("Войти");
  await expect(page.getByRole("alert")).toContainText("Проверьте");
  await page.locator("input[type=password]").fill("demo123");
  await click("Войти");
  await expect(page.getByText(/Выполнено задач/)).toBeVisible();
  await shot("06-profile");
  await page.locator('nav a[href="/grades"]').click();
  for (const [index, score] of ["4,67", "3,67", "4,67", "4,50"].entries()) {
    await click(index + 1 + " сем.");
    await expect(page.getByText(/Средний балл/)).toContainText(score);
  }
  await shot("06-grades");
  await page.locator('nav a[href="/tasks"]').click();
  await expect(page.getByText("Загрузка…")).toHaveCount(0);
  await expect(page.getByText("Выполнено задач: 1 из 4")).toBeVisible()
  await shot("06-counter-before")
  await click("Завершить первую открытую")
  await expect(page.getByText("Выполнено задач: 2 из 4")).toBeVisible()
  await shot("06-counter-after")
  const title = "Подготовить презентацию к защите";
  await page.locator("form input").first().fill(title);
  await page.locator("input[type=date]").fill("2026-12-28");
  await click("Добавить");
  await page.getByRole("link", { name: new RegExp(title) }).waitFor();
  await shot("07-tasks");
  await page.getByRole("link", { name: new RegExp(title) }).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  const api = "http://localhost:3001" + new URL(page.url()).pathname;
  const capture = async (name, status) => {
    const response = await request.get(api);
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.status).toBe(status);
    const inspect = await page.context().newPage();
    await inspect.goto(api);
    await inspect.screenshot({ path: "evidence/" + name + "-api.png" });
    await inspect.close();
    await shot(name);
  };
  await capture("09-before", "todo");
  const patch = page.waitForResponse(
    (r) => r.request().method() === "PATCH" && r.url() === api,
  );
  await click("Готово");
  expect((await patch).ok()).toBeTruthy();
  await page.reload();
  await expect(page.getByRole("button", { name: "Готово" })).toBeDisabled();
  await capture("09-after", "done");
  await page.setViewportSize({ width: 375, height: 812 });
  await shot("09-mobile");
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  page.once("dialog", (d) => d.accept());
  await click("Удалить");
  await expect(page).toHaveURL(/tasks$/);
  expect((await request.get(api)).status()).toBe(404);
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.route("**/tasks", (r) =>
    r.request().resourceType() === "fetch" ? r.abort() : r.continue(),
  );
  await page.reload();
  await expect(page.getByRole("alert")).toBeVisible();
  await shot("09-error");
  await page.unroute("**/tasks");
  await click("Повторить загрузку");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await page.goto("/unknown");
  await expect(page.getByText("Страница не найдена")).toBeVisible();
  await shot("08-404");
  await page.getByRole("link", { name: /На главную/ }).click();
  await click("Выйти");
  await expect(page).toHaveURL(/login$/);
  expect(errors).toEqual([]);
});
