"use client";

import { useState, useTransition } from "react";
import { deleteFinanceEntry, updateFinanceStatus } from "./actions";
import { formatCurrency, formatDate, FINANCE_STATUS_LABELS } from "@/lib/labels";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { FinanceForm } from "./finance-form";
import type { FinanceStatus } from "@/generated/prisma/client";

type UserOption = { id: string; name: string };

type EntryItem = {
  id: string;
  type: string;
  description: string;
  amount: number;
  dueDate: Date | null;
  paidDate: Date | null;
  status: string;
  category: string | null;
  notes: string | null;
  payerId: string | null;
  payer: { id: string; name: string } | null;
  recurringChargeId: string | null;
};

const STATUS_OPTIONS = ["PENDENTE", "PAGO", "ATRASADO", "CANCELADO"] as const;

function statusColor(status: string) {
  switch (status) {
    case "PAGO":
      return "text-emerald-700 bg-emerald-50";
    case "ATRASADO":
      return "text-red-700 bg-red-50";
    case "CANCELADO":
      return "text-neutral-500 bg-neutral-100";
    default:
      return "text-amber-700 bg-amber-50";
  }
}

function Row({ entry, users }: { entry: EntryItem; users: UserOption[] }) {
  const [editing, setEditing] = useState(false);
  const [, startTransition] = useTransition();

  if (editing) {
    return (
      <tr>
        <td colSpan={8} className="py-2">
          <FinanceForm users={users} entry={entry} onDone={() => setEditing(false)} />
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-t border-neutral-100">
      <td className="py-2 pr-2">
        {entry.description}
        {entry.recurringChargeId && (
          <span className="ml-1.5 text-[10px] uppercase text-emerald-700 bg-emerald-50 rounded px-1 py-0.5">
            Recorrente
          </span>
        )}
      </td>
      <td className="py-2 pr-2 text-neutral-500">{entry.category ?? "-"}</td>
      <td className="py-2 pr-2 text-neutral-500">{entry.payer?.name ?? "-"}</td>
      <td className="py-2 pr-2 whitespace-nowrap">{formatDate(entry.dueDate)}</td>
      <td className="py-2 pr-2 whitespace-nowrap font-medium">
        {formatCurrency(entry.amount)}
      </td>
      <td className="py-2 pr-2">
        <select
          value={entry.status}
          onChange={(e) =>
            startTransition(() =>
              updateFinanceStatus(entry.id, e.target.value as FinanceStatus)
            )
          }
          className={`text-xs rounded px-1.5 py-1 border-0 ${statusColor(entry.status)}`}
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {FINANCE_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </td>
      <td className="py-2 pr-2 text-neutral-500 whitespace-nowrap">
        {formatDate(entry.paidDate)}
      </td>
      <td className="py-2 pr-2">
        <div className="flex gap-3 justify-end">
          <button
            onClick={() => setEditing(true)}
            className="text-xs text-neutral-500 hover:text-emerald-700"
          >
            Editar
          </button>
          <ConfirmDeleteButton
            action={() => deleteFinanceEntry(entry.id)}
            confirmMessage={`Excluir "${entry.description}"?`}
          />
        </div>
      </td>
    </tr>
  );
}

export function FinanceTable({
  entries,
  users,
}: {
  entries: EntryItem[];
  users: UserOption[];
}) {
  if (entries.length === 0) {
    return <p className="text-sm text-neutral-400 italic py-4">Nenhum lançamento.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-neutral-400 uppercase">
            <th className="py-2 pr-2 font-medium">Descrição</th>
            <th className="py-2 pr-2 font-medium">Categoria</th>
            <th className="py-2 pr-2 font-medium">Responsável</th>
            <th className="py-2 pr-2 font-medium">Vencimento</th>
            <th className="py-2 pr-2 font-medium">Valor</th>
            <th className="py-2 pr-2 font-medium">Status</th>
            <th className="py-2 pr-2 font-medium">Pago em</th>
            <th className="py-2 pr-2 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <Row key={entry.id} entry={entry} users={users} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
