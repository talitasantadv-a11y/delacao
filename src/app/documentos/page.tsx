import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { UploadForm } from "./upload-form";
import { DocumentList } from "./document-list";
import { DOCUMENT_CATEGORY_LABELS } from "@/lib/labels";

const CATEGORIES = ["REGIMENTO_INTERNO", "REGIMENTO_COMPETICAO", "OUTRO"] as const;

export default async function DocumentosPage() {
  const session = await auth();
  const canDeleteAny = ["ADMIN", "FINANCEIRO"].includes(session?.user.role ?? "");

  const documents = await prisma.document.findMany({
    include: { uploadedBy: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Documentos</h1>
        <p className="text-sm text-neutral-500">
          Regimento interno do time e regulamentos de competições
        </p>
      </div>

      <UploadForm />

      {CATEGORIES.map((category) => (
        <section key={category} className="space-y-2">
          <h2 className="text-sm font-semibold text-neutral-600">
            {DOCUMENT_CATEGORY_LABELS[category]}
          </h2>
          <div className="bg-white border border-neutral-200 rounded-lg p-4">
            <DocumentList
              documents={documents.filter((d) => d.category === category)}
              canDeleteAny={canDeleteAny}
              currentUserId={session!.user.id}
            />
          </div>
        </section>
      ))}
    </div>
  );
}
