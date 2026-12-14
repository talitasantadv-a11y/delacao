import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { FinanceForm } from "./finance-form";
import { FinanceTable } from "./finance-table";
import { formatCurrency } from "@/lib/labels";
import { ensureRecurringChargesGenerated } from "@/lib/recurring-charges";

export default async function FinanceiroPage() {
  await ensureRecurringChargesGenerated();

  const [entries, users] = await Promise.all([
    prisma.financeEntry.findMany({
      include: { payer: { select: { id: true, name: true } } },
      orderBy: [{ status: "asc" }, { dueDate: "asc" }],
    }),
    prisma.user.findMany({
      where: { active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const aPagar = entries.filter((e) => e.type === "PAGAR");
  const aReceber = entries.filter((e) => e.type === "RECEBER");

  const totalPagarPendente = aPagar
    .filter((e) => e.status === "PENDENTE" || e.status === "ATRASADO")
    .reduce((sum, e) => sum + e.amount, 0);

  const totalReceberPendente = aReceber
    .filter((e) => e.status === "PENDENTE" || e.status === "ATRASADO")
    .reduce((sum, e) => sum + e.amount, 0);

  const saldo = totalReceberPendente - totalPagarPendente;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Financeiro</h1>
          <p className="text-sm text-neutral-500">Contas a pagar e a receber</p>
        </div>
        <Link
          href="/financeiro/recorrentes"
          className="text-sm text-emerald-700 hover:underline whitespace-nowrap"
        >
          Cobranças recorrentes →
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-xs text-neutral-400 uppercase">A pagar (pendente)</p>
          <p className="text-lg font-semibold text-red-600">
            {formatCurrency(totalPagarPendente)}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-xs text-neutral-400 uppercase">A receber (pendente)</p>
          <p className="text-lg font-semibold text-emerald-700">
            {formatCurrency(totalReceberPendente)}
          </p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <p className="text-xs text-neutral-400 uppercase">Saldo projetado</p>
          <p
            className={`text-lg font-semibold ${saldo >= 0 ? "text-emerald-700" : "text-red-600"}`}
          >
            {formatCurrency(saldo)}
          </p>
        </div>
      </div>

      <FinanceForm users={users} />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-neutral-600">Contas a pagar</h2>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <FinanceTable entries={aPagar} users={users} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-neutral-600">Contas a receber</h2>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <FinanceTable entries={aReceber} users={users} />
        </div>
      </section>
    </div>
  );
}
