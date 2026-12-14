"use client";

import { deleteDocument } from "./actions";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { formatDate } from "@/lib/labels";

type DocItem = {
  id: string;
  title: string;
  fileName: string;
  fileUrl: string;
  createdAt: Date;
  uploadedById: string | null;
  uploadedBy: { name: string } | null;
};

export function DocumentList({
  documents,
  canDeleteAny,
  currentUserId,
}: {
  documents: DocItem[];
  canDeleteAny: boolean;
  currentUserId: string;
}) {
  if (documents.length === 0) {
    return <p className="text-sm text-neutral-400 italic py-2">Nenhum documento nesta categoria.</p>;
  }

  return (
    <ul className="divide-y divide-neutral-100">
      {documents.map((doc) => {
        const canDelete = canDeleteAny || doc.uploadedById === currentUserId;
        return (
          <li key={doc.id} className="py-2 flex items-center justify-between gap-3">
            <div>
              <a
                href={doc.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-emerald-700 hover:underline"
              >
                {doc.title}
              </a>
              <p className="text-xs text-neutral-400">
                {doc.fileName} · enviado por {doc.uploadedBy?.name ?? "—"} em{" "}
                {formatDate(doc.createdAt)}
              </p>
            </div>
            {canDelete && (
              <ConfirmDeleteButton
                action={() => deleteDocument(doc.id)}
                confirmMessage={`Excluir o documento "${doc.title}"?`}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
