const { test, expect } = require("@playwright/test");
for (const offline of [false, true]) {
  test(
    "Учебные инструменты " + (offline ? "HTML" : "React"),
    async ({ page }) => {
      page.setDefaultTimeout(4500);
      await page.goto(
        offline
          ? require("url").pathToFileURL(process.cwd() + "/Campus.html").href
          : "/",
      );
      await page.locator("input").first().fill("demo");
      await page.locator("input[type=password]").fill("demo123");
      await page.getByText("Войти", { exact: true }).click();
      const nav = (name) => page.locator("nav").getByText(name).click();
      await nav("Расписание");
      await page.locator(".week button").first().click();
      await page.screenshot({ path: "evidence/schedule.png", fullPage: true });
      await page
        .getByText("Создать конспект", { exact: false })
        .first()
        .click();
      await expect(page.locator("select")).toHaveValue("Базы данных");
      await page.getByPlaceholder("Тема занятия").fill("Ключи");
      await page.locator("textarea").fill("Уникальные значения");
      await page.getByText("Сохранить", { exact: true }).click();
      await page.reload();
      await page.locator(".entry").click();
      await expect(page.locator("textarea")).toHaveValue("Уникальные значения");
      await page.setViewportSize({ width: 375, height: 812 });
      for (const name of ["Конспекты", "Расписание", "Фокус"]) {
        await nav(name);
        await expect(page.locator("h1")).toHaveText(name);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(375);
      }
      await page.getByText("Начать", { exact: true }).click();
      await expect(page.locator("output")).toHaveText("24:59");
      await page.reload();
      await page.getByText("Пауза", { exact: true }).click();
      await expect(page.getByText("Продолжить")).toBeVisible();
    },
  );
}

test("Поиск по описанию и завершение из таймера", async ({ page }) => {
  await page.goto(
    require("url").pathToFileURL(process.cwd() + "/Campus.html").href,
  );
  await page.locator("input").first().fill("demo");
  await page.locator("input[type=password]").fill("demo123");
  await page.getByText("Войти", { exact: true }).click();
  await page.locator("header nav").getByText("Задачи").click();
  await page.locator("form input").first().fill("Сдать отчёт");
  await page.locator("textarea").fill("Приложить диаграмму");
  await page.getByLabel("Приоритет").selectOption("high");
  await page.getByText("Добавить", { exact: true }).click();
  await page.getByRole("searchbox").fill("диаграмму");
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page.locator("article")).toContainText("Высокий");
  await page.locator(".timer-link").click();
  await expect(page.locator("h3")).toHaveText("Сдать отчёт");
  await page.getByText("Завершить задачу").click();
  await expect(page.locator("b")).toHaveText("Выполнено");
});
test("Проверка пересечений и сохранение занятия",async({page})=>{
  await page.goto(require("url").pathToFileURL(process.cwd()+"/Campus.html").href);
  await page.locator("input").first().fill("demo");
  await page.locator("input[type=password]").fill("demo123");
  await page.getByText("Войти",{exact:true}).click();
  await page.locator("header nav").getByText("Расписание").click();
  await page.locator(".week button").first().click();
  await page.getByText("Добавить занятие").click();
  await page.locator('[name=subject]').fill("Философия");
  await page.locator('[name=room]').fill("101");
  await page.locator('[name=start]').fill("09:00");
  await page.locator('[name=end]').fill("10:00");
  await page.getByText("Сохранить",{exact:true}).click();
  await expect(page.getByRole("alert")).toContainText("уже есть занятие");
  await page.locator('[name=start]').fill("17:00");
  await page.locator('[name=end]').fill("18:00");
  await page.getByText("Сохранить",{exact:true}).click();
  await page.reload();
  await page.locator(".week button").first().click();
  await expect(page.getByText("Философия",{exact:true})).toBeVisible();
});
