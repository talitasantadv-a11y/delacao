import { prisma } from "@/lib/prisma";
import { TaskForm } from "./task-form";
import { TaskBoard } from "./task-board";

export default async function TarefasPage() {
  const [tasks, users] = await Promise.all([
    prisma.task.findMany({
      include: { assignees: { select: { id: true, name: true } } },
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
    }),
    prisma.user.findMany({
      where: { active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Tarefas</h1>
        <p className="text-sm text-neutral-500">
          Pendências e organização do time
        </p>
      </div>
      <TaskForm users={users} />
      <TaskBoard tasks={tasks} users={users} />
    </div>
  );
}
