// Лабораторная 3. Проверка логина и работа с оценками.
// Результаты выводятся в консоль (F12 -> Console).

function validateLogin(login, password) {
  if (login === "" || password === "") {
    return "Заполните оба поля";
  }
  if (login === "ivanov" && password === "student123") {
    return "Добро пожаловать!";
  }
  return "Неверный логин или пароль";
}

// оценки: 1 курс - семестры 1 и 2, 2 курс - семестры 3 и 4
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

// ДЗ: средний балл за семестр
function getAverageGradeBySemester(grades, semester) {
  return getAverageGrade(getGradesBySemester(grades, semester));
}

// ДЗ: предмет с самой высокой оценкой (если таких несколько, вернётся первый)
function getBestSubject(grades) {
  if (grades.length === 0) {
    return null;
  }
  return grades.reduce((best, item) => (item.grade > best.grade ? item : best));
}

// итоговая оценка за год: курс N это семестры 2N-1 и 2N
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

// ДЗ: getAverageGrade в виде стрелочной функции
const getAverageGradeArrow = (grades) =>
  grades.length === 0
    ? 0
    : grades.reduce((acc, item) => acc + item.grade, 0) / grades.length;

// ---------- проверка ----------
console.log('validateLogin("", ""):', validateLogin("", ""));
console.log('validateLogin("ivanov", "wrong"):', validateLogin("ivanov", "wrong"));
console.log('validateLogin("ivanov", "student123"):', validateLogin("ivanov", "student123"));

console.log("getGradesBySemester(grades, 3):", getGradesBySemester(grades, 3));
console.log("getAverageGrade(grades):", Number(getAverageGrade(grades).toFixed(2)));

// ---------- ДЗ ----------
console.log("getAverageGradeBySemester(grades, 1):", Number(getAverageGradeBySemester(grades, 1).toFixed(2)));
console.log("getBestSubject(grades):", getBestSubject(grades));
console.log("getYearGrade(grades, 1):", getYearGrade(grades, 1));
console.log("getYearGrade(grades, 2):", getYearGrade(grades, 2));
console.log("getAverageGradeArrow(grades):", Number(getAverageGradeArrow(grades).toFixed(2)));
console.log("filter, только пятёрки:", grades.filter((item) => item.grade === 5));
console.log("map, названия предметов:", grades.map((item) => item.subject));
console.log('"5" === 5:', "5" === 5);
console.log('"5" == 5:', "5" == 5);
