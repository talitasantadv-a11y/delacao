"use client";

import { useRef, useTransition } from "react";
import { createTask, updateTask } from "./actions";

type UserOption = { id: string; name: string };

type TaskFormValues = {
  id: string;
  title: string;
  description: string | null;
  dueDate: Date | null;
  category: string | null;
  assigneeIds: string[];
};

export function TaskForm({
  users,
  task,
  onDone,
}: {
  users: UserOption[];
  task?: TaskFormValues;
  onDone?: () => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      if (task) {
        await updateTask(task.id, formData);
      } else {
        await createTask(formData);
        formRef.current?.reset();
      }
      onDone?.();
    });
  }

  const dueDateValue = task?.dueDate
    ? new Date(task.dueDate).toISOString().slice(0, 10)
    : "";

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-white border border-neutral-200 rounded-lg p-4"
    >
      <input
        name="title"
        placeholder="Título da tarefa"
        defaultValue={task?.title}
        required
        className="md:col-span-2 rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <input
        name="category"
        placeholder="Categoria (ex: Uniforme, Viagem)"
        defaultValue={task?.category ?? ""}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <input
        type="date"
        name="dueDate"
        defaultValue={dueDateValue}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <textarea
        name="description"
        placeholder="Descrição (opcional)"
        defaultValue={task?.description ?? ""}
        className="md:col-span-4 rounded-md border border-neutral-300 px-3 py-2 text-sm"
        rows={2}
      />
      <div className="md:col-span-4">
        <p className="text-xs font-medium text-neutral-500 mb-1">
          Responsáveis (opcional, pode marcar mais de uma)
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {users.map((u) => (
            <label key={u.id} className="flex items-center gap-1.5 text-sm">
              <input
                type="checkbox"
                name="assigneeIds"
                value={u.id}
                defaultChecked={task?.assigneeIds?.includes(u.id)}
              />
              {u.name}
            </label>
          ))}
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-medium rounded-md px-4 py-2 transition-colors"
        >
          {isPending ? "Salvando..." : task ? "Salvar" : "Adicionar"}
        </button>
        {task && onDone && (
          <button
            type="button"
            onClick={onDone}
            className="text-sm text-neutral-500 hover:text-neutral-700 px-2"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
