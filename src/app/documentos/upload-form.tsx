"use client";

import { useRef, useState, useTransition } from "react";
import { uploadDocument } from "./actions";

export function UploadForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await uploadDocument(formData);
        formRef.current?.reset();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Erro ao enviar arquivo");
      }
    });
  }

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-white border border-neutral-200 rounded-lg p-4"
    >
      <input
        name="title"
        placeholder="Título do documento"
        required
        className="md:col-span-2 rounded-md border border-neutral-300 px-3 py-2 text-sm"
      />
      <select
        name="category"
        defaultValue="OUTRO"
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm"
      >
        <option value="REGIMENTO_INTERNO">Regimento Interno do Time</option>
        <option value="REGIMENTO_COMPETICAO">Regimento de Competições</option>
        <option value="OUTRO">Outro</option>
      </select>
      <input
        name="file"
        type="file"
        required
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm file:mr-2 file:text-emerald-700"
      />
      {error && (
        <p className="md:col-span-4 text-sm text-red-600">{error}</p>
      )}
      <div>
        <button
          type="submit"
          disabled={isPending}
          className="bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-medium rounded-md px-4 py-2 transition-colors"
        >
          {isPending ? "Enviando..." : "Enviar documento"}
        </button>
      </div>
    </form>
  );
}
