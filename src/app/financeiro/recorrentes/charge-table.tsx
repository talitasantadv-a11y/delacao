"use client";

import { useTransition } from "react";
import { deleteRecurringCharge, toggleRecurringChargeActive } from "./actions";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { formatCurrency, FINANCE_TYPE_LABELS } from "@/lib/labels";

type ChargeItem = {
  id: string;
  description: string;
  amount: number;
  dayOfMonth: number;
  type: string;
  category: string | null;
  active: boolean;
  scope: string;
  payer: { id: string; name: string } | null;
};

function Row({ charge }: { charge: ChargeItem }) {
  const [isPending, startTransition] = useTransition();

  return (
    <tr className={`border-t border-neutral-100 ${!charge.active ? "opacity-50" : ""}`}>
      <td className="py-2 pr-2">{charge.description}</td>
      <td className="py-2 pr-2 text-neutral-500">{charge.category ?? "-"}</td>
      <td className="py-2 pr-2">{FINANCE_TYPE_LABELS[charge.type]}</td>
      <td className="py-2 pr-2 font-medium">{formatCurrency(charge.amount)}</td>
      <td className="py-2 pr-2">Todo dia {charge.dayOfMonth}</td>
      <td className="py-2 pr-2">
        {charge.scope === "INDIVIDUAL"
          ? charge.payer?.name ?? "-"
          : "Todas as integrantes"}
      </td>
      <td className="py-2 pr-2">
        <div className="flex gap-3 justify-end items-center">
          <label className="flex items-center gap-1.5 text-xs text-neutral-500">
            <input
              type="checkbox"
              checked={charge.active}
              disabled={isPending}
              onChange={(e) =>
                startTransition(() =>
                  toggleRecurringChargeActive(charge.id, e.target.checked)
                )
              }
            />
            Ativa
          </label>
          <ConfirmDeleteButton
            action={() => deleteRecurringCharge(charge.id)}
            confirmMessage={`Excluir a cobrança recorrente "${charge.description}"? Lançamentos já gerados não serão removidos.`}
          />
        </div>
      </td>
    </tr>
  );
}

export function ChargeTable({ charges }: { charges: ChargeItem[] }) {
  if (charges.length === 0) {
    return (
      <p className="text-sm text-neutral-400 italic py-4">
        Nenhuma cobrança recorrente cadastrada.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-neutral-400 uppercase">
            <th className="py-2 pr-2 font-medium">Descrição</th>
            <th className="py-2 pr-2 font-medium">Categoria</th>
            <th className="py-2 pr-2 font-medium">Tipo</th>
            <th className="py-2 pr-2 font-medium">Valor</th>
            <th className="py-2 pr-2 font-medium">Repetição</th>
            <th className="py-2 pr-2 font-medium">Responsável</th>
            <th className="py-2 pr-2 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {charges.map((charge) => (
            <Row key={charge.id} charge={charge} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
