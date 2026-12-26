import { Button } from "@consta/uikit/Button";
export default function DoneCounter({ tasks, onDone, disabled }) {
  const first = tasks.find((t) => t.status !== "done");
  const n = tasks.filter((t) => t.status === "done").length;
  return (
    <>
      <h2>
        Выполнено задач: {n} из {tasks.length}
      </h2>
      <progress max={tasks.length || 1} value={n} />
      {first && (
        <Button
          size="s"
          view="secondary"
          disabled={disabled}
          label="Завершить первую открытую"
          onClick={() => onDone(first.id, "done")}
        />
      )}
    </>
  );
}
