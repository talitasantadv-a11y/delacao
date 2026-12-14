"use client";

import { useTransition } from "react";
import { resetAthletePassword } from "./actions";

export function ResetPasswordButton({ id, name }: { id: string; name: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        const newPassword = window.prompt(
          `Nova senha provisória para ${name} (mín. 6 caracteres):`
        );
        if (newPassword) {
          startTransition(() => resetAthletePassword(id, newPassword));
        }
      }}
      className="text-xs text-neutral-500 hover:text-emerald-700 disabled:opacity-50"
    >
      Redefinir senha
    </button>
  );
}
