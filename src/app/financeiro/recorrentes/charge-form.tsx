"use client";

import { useRef, useState, useTransition } from "react";
import { createRecurringCharge } from "./actions";

type UserOption = { id: string; name: string };

export function ChargeForm({ users }: { users: UserOption[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [scope, setScope] = useState("TODAS");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await createRecurringCharge(formData);
        formRef.current?.reset();
        setScope("TODAS");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Erro ao criar cobrança");
      }
    });
  }

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3 bg-white border border-neutral-200 rounded-lg p-4"
    >
      <select
        name="type"
        defaultValue="RECEBER"
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      >
        <option value="RECEBER">A receber</option>
        <option value="PAGAR">A pagar</option>
      </select>
      <input
        name="description"
        placeholder="Descrição (ex: Mensalidade)"
        required
        className="md:col-span-2 rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <input
        name="amount"
        placeholder="Valor (R$)"
        inputMode="decimal"
        required
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <input
        name="dayOfMonth"
        type="number"
        min={1}
        max={28}
        placeholder="Dia do mês"
        defaultValue={5}
        required
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <input
        name="category"
        placeholder="Categoria"
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <select
        name="scope"
        value={scope}
        onChange={(e) => setScope(e.target.value)}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      >
        <option value="TODAS">Todas as integrantes ativas</option>
        <option value="INDIVIDUAL">Uma integrante específica</option>
      </select>
      {scope === "INDIVIDUAL" && (
        <select
          name="payerId"
          required
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        >
          <option value="">Selecione a responsável</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </select>
      )}
      {error && <p className="md:col-span-6 text-sm text-red-600">{error}</p>}
      <div>
        <button
          type="submit"
          disabled={isPending}
          className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-medium rounded-md px-4 py-2 transition-colors"
        >
          {isPending ? "Salvando..." : "Criar cobrança recorrente"}
        </button>
      </div>
    </form>
  );
}
