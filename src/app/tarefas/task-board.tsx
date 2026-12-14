"use client";

import { useState, useTransition } from "react";
import { deleteTask, updateTaskStatus } from "./actions";
import { formatDate, TASK_STATUS_LABELS } from "@/lib/labels";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { TaskForm } from "./task-form";
import type { TaskStatus } from "@/generated/prisma/client";

type UserOption = { id: string; name: string };

type TaskItem = {
  id: string;
  title: string;
  description: string | null;
  dueDate: Date | null;
  status: string;
  category: string | null;
  assignees: { id: string; name: string }[];
};

const COLUMNS = ["PENDENTE", "EM_ANDAMENTO", "CONCLUIDA"] as const;

function isOverdue(task: TaskItem) {
  if (!task.dueDate || task.status === "CONCLUIDA") return false;
  return new Date(task.dueDate) < new Date(new Date().toDateString());
}

function TaskCard({
  task,
  users,
}: {
  task: TaskItem;
  users: UserOption[];
}) {
  const [editing, setEditing] = useState(false);
  const [, startTransition] = useTransition();

  if (editing) {
    return (
      <TaskForm
        users={users}
        task={{
          id: task.id,
          title: task.title,
          description: task.description,
          dueDate: task.dueDate,
          category: task.category,
          assigneeIds: task.assignees.map((a) => a.id),
        }}
        onDone={() => setEditing(false)}
      />
    );
  }

  return (
    <div className="bg-white border border-neutral-200 rounded-lg p-3 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium">{task.title}</p>
        {isOverdue(task) && (
          <span className="text-[10px] uppercase font-semibold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
            Atrasada
          </span>
        )}
      </div>
      {task.description && (
        <p className="text-xs text-neutral-500">{task.description}</p>
      )}
      <div className="flex flex-wrap gap-2 text-xs text-neutral-500">
        {task.category && (
          <span className="bg-neutral-100 rounded px-1.5 py-0.5">
            {task.category}
          </span>
        )}
        {task.dueDate && <span>Prazo: {formatDate(task.dueDate)}</span>}
      </div>
      {task.assignees.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.assignees.map((a) => (
            <span
              key={a.id}
              className="text-xs bg-emerald-50 text-emerald-700 rounded px-1.5 py-0.5"
            >
              {a.name}
            </span>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between pt-1">
        <select
          value={task.status}
          onChange={(e) =>
            startTransition(() =>
              updateTaskStatus(task.id, e.target.value as TaskStatus)
            )
          }
          className="text-xs border border-neutral-300 rounded px-1.5 py-1"
        >
          {COLUMNS.map((s) => (
            <option key={s} value={s}>
              {TASK_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <div className="flex gap-3">
          <button
            onClick={() => setEditing(true)}
            className="text-xs text-neutral-500 hover:text-emerald-700"
          >
            Editar
          </button>
          <ConfirmDeleteButton
            action={() => deleteTask(task.id)}
            confirmMessage={`Excluir a tarefa "${task.title}"?`}
          />
        </div>
      </div>
    </div>
  );
}

export function TaskBoard({
  tasks,
  users,
}: {
  tasks: TaskItem[];
  users: UserOption[];
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {COLUMNS.map((status) => {
        const columnTasks = tasks.filter((t) => t.status === status);
        return (
          <div key={status} className="space-y-3">
            <h2 className="text-sm font-semibold text-neutral-600 flex items-center justify-between">
              {TASK_STATUS_LABELS[status]}
              <span className="text-xs font-normal text-neutral-400">
                {columnTasks.length}
              </span>
            </h2>
            <div className="space-y-2">
              {columnTasks.map((task) => (
                <TaskCard key={task.id} task={task} users={users} />
              ))}
              {columnTasks.length === 0 && (
                <p className="text-xs text-neutral-400 italic">
                  Nenhuma tarefa
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
