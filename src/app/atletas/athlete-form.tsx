"use client";

import { useRef, useTransition } from "react";
import { createAthlete, updateAthleteProfile } from "./actions";

type AthleteFormValues = {
  id: string;
  name: string;
  email: string;
  role: string;
  oabNumber: string | null;
  oabState: string | null;
  cpf: string | null;
  phone: string | null;
  birthDate: Date | null;
  uniformSize: string | null;
  medicalCertDate: Date | null;
  medicalCertOk: boolean;
  active: boolean;
  notes: string | null;
};

const UNIFORM_SIZES = ["PP", "P", "M", "G", "GG", "XG"];

export function AthleteForm({
  athlete,
  canManage,
  onDone,
}: {
  athlete?: AthleteFormValues;
  canManage: boolean;
  onDone?: () => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      if (athlete) {
        await updateAthleteProfile(athlete.id, formData);
      } else {
        await createAthlete(formData);
        formRef.current?.reset();
      }
      onDone?.();
    });
  }

  const birthDateValue = athlete?.birthDate
    ? new Date(athlete.birthDate).toISOString().slice(0, 10)
    : "";
  const medicalCertDateValue = athlete?.medicalCertDate
    ? new Date(athlete.medicalCertDate).toISOString().slice(0, 10)
    : "";

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-white border border-neutral-200 rounded-lg p-4"
    >
      <input
        name="name"
        placeholder="Nome completo"
        defaultValue={athlete?.name}
        required
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />

      {!athlete && (
        <>
          <input
            name="email"
            type="email"
            placeholder="E-mail (login)"
            required
            className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
          />
          <input
            name="password"
            type="password"
            placeholder="Senha provisória"
            required
            minLength={6}
            className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
          />
        </>
      )}

      {canManage && (
        <select
          name="role"
          defaultValue={athlete?.role ?? "ATLETA"}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
        >
          <option value="ATLETA">Atleta</option>
          <option value="FINANCEIRO">Financeiro</option>
          <option value="ADMIN">Administradora</option>
        </select>
      )}

      <input
        name="oabNumber"
        placeholder="Nº OAB"
        defaultValue={athlete?.oabNumber ?? ""}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <input
        name="oabState"
        placeholder="OAB/UF"
        maxLength={2}
        defaultValue={athlete?.oabState ?? ""}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm uppercase"
      />
      <input
        name="cpf"
        placeholder="CPF"
        defaultValue={athlete?.cpf ?? ""}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <input
        name="phone"
        placeholder="Telefone/WhatsApp"
        defaultValue={athlete?.phone ?? ""}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <label className="flex flex-col text-xs text-neutral-500 gap-1">
        Nascimento
        <input
          type="date"
          name="birthDate"
          defaultValue={birthDateValue}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
        />
      </label>
      <select
        name="uniformSize"
        defaultValue={athlete?.uniformSize ?? ""}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      >
        <option value="">Tamanho uniforme</option>
        {UNIFORM_SIZES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <label className="flex flex-col text-xs text-neutral-500 gap-1">
        Atestado médico (data)
        <input
          type="date"
          name="medicalCertDate"
          defaultValue={medicalCertDateValue}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
        />
      </label>
      <label className="flex items-center gap-2 text-sm self-end pb-2">
        <input
          type="checkbox"
          name="medicalCertOk"
          defaultChecked={athlete?.medicalCertOk}
        />
        Atestado entregue e válido
      </label>
      {canManage && athlete && (
        <label className="flex items-center gap-2 text-sm self-end pb-2">
          <input
            type="checkbox"
            name="active"
            defaultChecked={athlete?.active ?? true}
          />
          Ativa no time
        </label>
      )}
      <textarea
        name="notes"
        placeholder="Observações (opcional)"
        defaultValue={athlete?.notes ?? ""}
        className="md:col-span-4 rounded-md border border-neutral-300 px-3 py-2 text-sm"
        rows={2}
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-medium rounded-md px-4 py-2 transition-colors"
        >
          {isPending ? "Salvando..." : athlete ? "Salvar" : "Cadastrar"}
        </button>
        {athlete && onDone && (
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
