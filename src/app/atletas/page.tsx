import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { AthleteForm } from "./athlete-form";
import { AthleteTable } from "./athlete-table";

export default async function AtletasPage() {
  const session = await auth();
  const canManage = ["ADMIN", "FINANCEIRO"].includes(session?.user.role ?? "");

  const athletes = await prisma.user.findMany({
    orderBy: [{ active: "desc" }, { name: "asc" }],
  });

  const pendingMedical = athletes.filter((a) => a.active && !a.medicalCertOk).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Atletas / Advogadas</h1>
        <p className="text-sm text-neutral-500">
          Cadastro do time, dados de OAB e documentação
        </p>
        {pendingMedical > 0 && (
          <p className="text-sm text-amber-700 bg-amber-50 inline-block rounded px-2 py-1 mt-2">
            {pendingMedical} integrante(s) com atestado médico pendente
          </p>
        )}
      </div>

      {canManage && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-neutral-600">
            Adicionar integrante
          </h2>
          <AthleteForm canManage={canManage} />
        </div>
      )}

      <div className="bg-white border border-neutral-200 rounded-lg p-4">
        <AthleteTable
          athletes={athletes}
          canManage={canManage}
          currentUserId={session!.user.id}
        />
      </div>
    </div>
  );
}
