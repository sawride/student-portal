function validateLogin(login, password) {
  if (login === "" || password === "") {
    return "Заполните оба поля";
  }
  if (login === "ivanov" && password === "student123") {
    return "Добро пожаловать!";
  }
  return "Неверный логин или пароль";
}

const grades = [
  { subject: "Математический анализ", semester: 1, grade: 4 },
  { subject: "Информатика", semester: 1, grade: 5 },
  { subject: "Основы программирования", semester: 1, grade: 5 },
  { subject: "Физика", semester: 2, grade: 3 },
  { subject: "Дискретная математика", semester: 2, grade: 4 },
  { subject: "Операционные системы", semester: 2, grade: 4 },
  { subject: "Проектирование интерфейсов", semester: 3, grade: 5 },
  { subject: "Базы данных", semester: 3, grade: 4 },
  { subject: "Веб-технологии", semester: 3, grade: 5 },
  { subject: "Компьютерные сети", semester: 4, grade: 4 },
  { subject: "Алгоритмы и структуры данных", semester: 4, grade: 5 },
];

function getGradesBySemester(grades, semester) {
  return grades.filter((item) => item.semester === semester);
}

function getAverageGrade(grades) {
  if (grades.length === 0) {
    return 0;
  }
  const sum = grades.reduce((acc, item) => acc + item.grade, 0);
  return sum / grades.length;
}

function getAverageGradeBySemester(grades, semester) {
  return getAverageGrade(getGradesBySemester(grades, semester));
}

function getBestSubject(grades) {
  if (grades.length === 0) {
    return null;
  }
  return grades.reduce((best, item) => (item.grade > best.grade ? item : best));
}

function getYearGrade(grades, year) {
  const yearGrades = grades.filter(
    (item) => item.semester === year * 2 - 1 || item.semester === year * 2
  );
  const average = getAverageGrade(yearGrades);
  return {
    year: year,
    average: Number(average.toFixed(2)),
    final: Math.round(average),
  };
}

const form = document.querySelector(".login-form");
const message = document.querySelector("#login-message");

if (form && message) {
  const loginInput = document.querySelector("#login");
  const passwordInput = document.querySelector("#pwd");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const login = loginInput.value;
    const password = passwordInput.value;

    message.textContent = validateLogin(login, password);

    const isSuccess = login === "ivanov" && password === "student123";
    message.classList.toggle("message--success", isSuccess);
    message.classList.toggle("message--error", !isSuccess);

    loginInput.classList.toggle("input--error", login === "");
    passwordInput.classList.toggle("input--error", password === "");
  });
}

const tabButtons = document.querySelectorAll(".tab-button");
const tabPanels = document.querySelectorAll(".tab-panel");

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("is-active"));
    tabPanels.forEach((p) => p.classList.add("is-hidden"));

    btn.classList.add("is-active");
    document.querySelector(btn.dataset.target).classList.remove("is-hidden");
  });
});

const gradesList = document.querySelector("#grades-list");

if (gradesList) {
  grades.forEach((g) => {
    const item = document.createElement("li");
    item.textContent = `${g.subject} — ${g.grade}`;
    gradesList.appendChild(item);
  });

  const summary = document.querySelector("#grades-summary");
  summary.textContent =
    `Средний балл: ${getAverageGrade(grades).toFixed(2)}. ` +
    `Итог за 1 курс: ${getYearGrade(grades, 1).final}, ` +
    `за 2 курс: ${getYearGrade(grades, 2).final}`;
}
