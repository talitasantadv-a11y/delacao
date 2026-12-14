"use client";

import { useState } from "react";
import { AthleteForm } from "./athlete-form";
import { ResetPasswordButton } from "./athlete-row-actions";
import { deleteAthlete } from "./actions";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { formatDate, ROLE_LABELS } from "@/lib/labels";

type AthleteItem = {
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

function Row({
  athlete,
  canManage,
  currentUserId,
}: {
  athlete: AthleteItem;
  canManage: boolean;
  currentUserId: string;
}) {
  const [editing, setEditing] = useState(false);
  const canEdit = canManage || athlete.id === currentUserId;

  if (editing) {
    return (
      <tr>
        <td colSpan={8} className="py-2">
          <AthleteForm
            athlete={athlete}
            canManage={canManage}
            onDone={() => setEditing(false)}
          />
        </td>
      </tr>
    );
  }

  return (
    <tr className={`border-t border-neutral-100 ${!athlete.active ? "opacity-50" : ""}`}>
      <td className="py-2 pr-2 font-medium">{athlete.name}</td>
      <td className="py-2 pr-2 text-neutral-500">{athlete.email}</td>
      <td className="py-2 pr-2 text-xs uppercase text-neutral-500">
        {ROLE_LABELS[athlete.role] ?? athlete.role}
      </td>
      <td className="py-2 pr-2 whitespace-nowrap">
        {athlete.oabNumber ? `${athlete.oabNumber}/${athlete.oabState ?? "-"}` : "-"}
      </td>
      <td className="py-2 pr-2">{athlete.phone ?? "-"}</td>
      <td className="py-2 pr-2">{athlete.uniformSize ?? "-"}</td>
      <td className="py-2 pr-2">
        {athlete.medicalCertOk ? (
          <span className="text-xs text-emerald-700 bg-emerald-50 rounded px-1.5 py-0.5">
            OK ({formatDate(athlete.medicalCertDate)})
          </span>
        ) : (
          <span className="text-xs text-red-700 bg-red-50 rounded px-1.5 py-0.5">
            Pendente
          </span>
        )}
      </td>
      <td className="py-2 pr-2">
        <div className="flex flex-wrap gap-3 justify-end">
          {canEdit && (
            <button
              onClick={() => setEditing(true)}
              className="text-xs text-neutral-500 hover:text-emerald-700"
            >
              Editar
            </button>
          )}
          {canManage && <ResetPasswordButton id={athlete.id} name={athlete.name} />}
          {canManage && athlete.id !== currentUserId && (
            <ConfirmDeleteButton
              action={() => deleteAthlete(athlete.id)}
              confirmMessage={`Remover ${athlete.name} do time?`}
            />
          )}
        </div>
      </td>
    </tr>
  );
}

export function AthleteTable({
  athletes,
  canManage,
  currentUserId,
}: {
  athletes: AthleteItem[];
  canManage: boolean;
  currentUserId: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-neutral-400 uppercase">
            <th className="py-2 pr-2 font-medium">Nome</th>
            <th className="py-2 pr-2 font-medium">E-mail</th>
            <th className="py-2 pr-2 font-medium">Papel</th>
            <th className="py-2 pr-2 font-medium">OAB</th>
            <th className="py-2 pr-2 font-medium">Telefone</th>
            <th className="py-2 pr-2 font-medium">Uniforme</th>
            <th className="py-2 pr-2 font-medium">Atestado</th>
            <th className="py-2 pr-2 font-medium"></th>
          </tr>
        </thead>
        <tbody>
          {athletes.map((athlete) => (
            <Row
              key={athlete.id}
              athlete={athlete}
              canManage={canManage}
              currentUserId={currentUserId}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
