"use client";

import { useTransition } from "react";

export function ConfirmDeleteButton({
  action,
  confirmMessage = "Tem certeza que deseja excluir?",
  label = "Excluir",
  className = "text-red-600 hover:text-red-800 text-xs font-medium",
}: {
  action: () => Promise<void>;
  confirmMessage?: string;
  label?: string;
  className?: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      className={`${className} disabled:opacity-50`}
      onClick={() => {
        if (confirm(confirmMessage)) {
          startTransition(() => {
            action();
          });
        }
      }}
    >
      {isPending ? "..." : label}
    </button>
  );
}
