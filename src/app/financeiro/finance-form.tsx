"use client";

import { useRef, useTransition } from "react";
import { createFinanceEntry, updateFinanceEntry } from "./actions";

type UserOption = { id: string; name: string };

type FinanceFormValues = {
  id: string;
  type: string;
  description: string;
  amount: number;
  dueDate: Date | null;
  category: string | null;
  notes: string | null;
  payerId: string | null;
};

export function FinanceForm({
  users,
  entry,
  onDone,
}: {
  users: UserOption[];
  entry?: FinanceFormValues;
  onDone?: () => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      if (entry) {
        await updateFinanceEntry(entry.id, formData);
      } else {
        await createFinanceEntry(formData);
        formRef.current?.reset();
      }
      onDone?.();
    });
  }

  const dueDateValue = entry?.dueDate
    ? new Date(entry.dueDate).toISOString().slice(0, 10)
    : "";

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3 bg-white border border-neutral-200 rounded-lg p-4"
    >
      <select
        name="type"
        defaultValue={entry?.type ?? "PAGAR"}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      >
        <option value="PAGAR">A pagar</option>
        <option value="RECEBER">A receber</option>
      </select>
      <input
        name="description"
        placeholder="Descrição"
        defaultValue={entry?.description}
        required
        className="md:col-span-2 rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <input
        name="amount"
        placeholder="Valor (R$)"
        defaultValue={entry?.amount}
        inputMode="decimal"
        required
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <input
        type="date"
        name="dueDate"
        defaultValue={dueDateValue}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <input
        name="category"
        placeholder="Categoria"
        defaultValue={entry?.category ?? ""}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <select
        name="payerId"
        defaultValue={entry?.payerId ?? ""}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      >
        <option value="">Responsável (opcional)</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.name}
          </option>
        ))}
      </select>
      <input
        name="notes"
        placeholder="Observações (opcional)"
        defaultValue={entry?.notes ?? ""}
        className="md:col-span-5 rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-medium rounded-md px-4 py-2 transition-colors"
        >
          {isPending ? "Salvando..." : entry ? "Salvar" : "Adicionar"}
        </button>
        {entry && onDone && (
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
