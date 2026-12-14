import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import Link from "next/link";
import { formatCurrency, formatDate, TASK_STATUS_LABELS } from "@/lib/labels";
import { ensureRecurringChargesGenerated } from "@/lib/recurring-charges";

function daysUntil(date: Date) {
  const now = new Date(new Date().toDateString());
  const target = new Date(new Date(date).toDateString());
  return Math.round((target.getTime() - now.getTime()) / 86400000);
}

export default async function DashboardPage() {
  const session = await auth();
  const role = session!.user.role;
  const canSeeFinance = role === "ADMIN" || role === "FINANCEIRO";

  if (canSeeFinance) await ensureRecurringChargesGenerated();

  const [openTasks, athletes, financeEntries] = await Promise.all([
    prisma.task.findMany({
      where: { status: { not: "CONCLUIDA" } },
      include: { assignees: { select: { name: true } } },
      orderBy: { dueDate: "asc" },
      take: 8,
    }),
    prisma.user.findMany({ where: { active: true } }),
    canSeeFinance
      ? prisma.financeEntry.findMany({
          where: { status: { in: ["PENDENTE", "ATRASADO"] } },
          orderBy: { dueDate: "asc" },
          take: 8,
        })
      : Promise.resolve([]),
  ]);

  const pendingMedical = athletes.filter((a) => !a.medicalCertOk);

  const totalPagarPendente = financeEntries
    .filter((e) => e.type === "PAGAR")
    .reduce((sum, e) => sum + e.amount, 0);
  const totalReceberPendente = financeEntries
    .filter((e) => e.type === "RECEBER")
    .reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold">Painel</h1>
        <p className="text-sm text-neutral-500">
          Olá, {session!.user.name}. Aqui está o resumo do time.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-xs text-neutral-400 uppercase">Tarefas em aberto</p>
          <p className="text-lg font-semibold">{openTasks.length}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-xs text-neutral-400 uppercase">Integrantes ativas</p>
          <p className="text-lg font-semibold">{athletes.length}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-xs text-neutral-400 uppercase">Atestados pendentes</p>
          <p className="text-lg font-semibold text-amber-700">
            {pendingMedical.length}
          </p>
        </div>
        {canSeeFinance && (
          <div className="bg-white border border-neutral-200 rounded-lg p-4">
            <p className="text-xs text-neutral-400 uppercase">Saldo pendente</p>
            <p
              className={`text-lg font-semibold ${
                totalReceberPendente - totalPagarPendente >= 0
                  ? "text-emerald-700"
                  : "text-red-600"
              }`}
            >
              {formatCurrency(totalReceberPendente - totalPagarPendente)}
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-neutral-200 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-neutral-600">
              Próximas tarefas
            </h2>
            <Link href="/tarefas" className="text-xs text-emerald-700 hover:underline">
              Ver todas
            </Link>
          </div>
          {openTasks.length === 0 && (
            <p className="text-sm text-neutral-400 italic">Nenhuma tarefa em aberto.</p>
          )}
          <ul className="divide-y divide-neutral-100">
            {openTasks.map((task) => {
              const days = task.dueDate ? daysUntil(task.dueDate) : null;
              const overdue = days !== null && days < 0;
              return (
                <li key={task.id} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{task.title}</p>
                    <p className="text-xs text-neutral-400">
                      {TASK_STATUS_LABELS[task.status]}
                      {task.assignees.length > 0
                        ? ` · ${task.assignees.map((a) => a.name).join(", ")}`
                        : ""}
                    </p>
                  </div>
                  {task.dueDate && (
                    <span
                      className={`text-xs whitespace-nowrap rounded px-1.5 py-0.5 ${
                        overdue
                          ? "text-red-700 bg-red-50"
                          : "text-neutral-500 bg-neutral-100"
                      }`}
                    >
                      {formatDate(task.dueDate)}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {canSeeFinance ? (
          <section className="bg-white border border-neutral-200 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-neutral-600">
                Próximos vencimentos financeiros
              </h2>
              <Link href="/financeiro" className="text-xs text-emerald-700 hover:underline">
                Ver financeiro
              </Link>
            </div>
            {financeEntries.length === 0 && (
              <p className="text-sm text-neutral-400 italic">Nenhum lançamento pendente.</p>
            )}
            <ul className="divide-y divide-neutral-100">
              {financeEntries.map((entry) => (
                <li key={entry.id} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{entry.description}</p>
                    <p className="text-xs text-neutral-400">
                      {entry.type === "PAGAR" ? "A pagar" : "A receber"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      {formatCurrency(entry.amount)}
                    </p>
                    <p className="text-xs text-neutral-400">
                      {formatDate(entry.dueDate)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <section className="bg-white border border-neutral-200 rounded-lg p-4 space-y-3">
            <h2 className="text-sm font-semibold text-neutral-600">
              Atestados médicos pendentes
            </h2>
            {pendingMedical.length === 0 && (
              <p className="text-sm text-neutral-400 italic">Tudo em dia!</p>
            )}
            <ul className="divide-y divide-neutral-100">
              {pendingMedical.map((a) => (
                <li key={a.id} className="py-2 text-sm">
                  {a.name}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {canSeeFinance && pendingMedical.length > 0 && (
        <section className="bg-white border border-neutral-200 rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-semibold text-neutral-600">
            Atestados médicos pendentes ({pendingMedical.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {pendingMedical.map((a) => (
              <span
                key={a.id}
                className="text-xs bg-amber-50 text-amber-700 rounded px-2 py-1"
              >
                {a.name}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
