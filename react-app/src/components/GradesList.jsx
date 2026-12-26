import { useState } from "react";
import { Button } from "@consta/uikit/Button";
export default function GradesList({ grades }) {
  const [term, setTerm] = useState(3);
  const list = grades.filter((g) => g.semester === term);
  return (
    <>
      <h1>Оценки</h1>
      <nav>
        {[1, 2, 3, 4].map((n) => (
          <Button
            key={n}
            view={term === n ? "primary" : "ghost"}
            label={n + " сем."}
            onClick={() => setTerm(n)}
          />
        ))}
      </nav>
      <section>
        <small>
          Средний балл ·{" "}
          {list.length
            ? (list.reduce((a, g) => a + g.grade, 0) / list.length)
                .toFixed(2)
                .replace(".", ",")
            : "—"}
        </small>
        {list.map((g) => (
          <article key={g.subject}>
            {g.subject}
            <b>{g.grade}</b>
          </article>
        ))}
      </section>
    </>
  );
}
