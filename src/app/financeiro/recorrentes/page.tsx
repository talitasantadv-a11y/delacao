import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ChargeForm } from "./charge-form";
import { ChargeTable } from "./charge-table";

export default async function RecorrentesPage() {
  const [charges, users] = await Promise.all([
    prisma.recurringCharge.findMany({
      include: { payer: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { active: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/financeiro" className="text-xs text-emerald-700 hover:underline">
          ← Voltar para financeiro
        </Link>
        <h1 className="text-xl font-semibold mt-1">Cobranças recorrentes</h1>
        <p className="text-sm text-neutral-500">
          Cadastre cobranças que se repetem todo mês (ex: mensalidade), atribuída
          a todas as integrantes ativas ou a uma específica — o sistema gera
          o lançamento automaticamente no financeiro.
        </p>
      </div>

      <ChargeForm users={users} />

      <div className="bg-white border border-neutral-200 rounded-lg p-4">
        <ChargeTable charges={charges} />
      </div>
    </div>
  );
}
