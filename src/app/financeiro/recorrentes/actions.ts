"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { ChargeScope, FinanceType } from "@/generated/prisma/client";
import { ensureRecurringChargesGenerated } from "@/lib/recurring-charges";

export async function createRecurringCharge(formData: FormData) {
  const description = String(formData.get("description") ?? "").trim();
  const amountRaw = String(formData.get("amount") ?? "").replace(",", ".");
  const amount = parseFloat(amountRaw);
  const dayOfMonth = parseInt(String(formData.get("dayOfMonth") ?? "1"), 10);
  const type = String(formData.get("type") ?? "RECEBER") as FinanceType;
  const scope = String(formData.get("scope") ?? "TODAS") as ChargeScope;
  const payerId = String(formData.get("payerId") ?? "") || null;

  if (!description) throw new Error("Descrição é obrigatória");
  if (isNaN(amount)) throw new Error("Valor inválido");
  if (isNaN(dayOfMonth) || dayOfMonth < 1 || dayOfMonth > 28) {
    throw new Error("Dia do mês deve ser entre 1 e 28");
  }
  if (scope === "INDIVIDUAL" && !payerId) {
    throw new Error("Selecione a responsável para uma cobrança individual");
  }

  await prisma.recurringCharge.create({
    data: {
      description,
      amount,
      dayOfMonth,
      type,
      scope,
      payerId: scope === "INDIVIDUAL" ? payerId : null,
      category: String(formData.get("category") ?? "") || null,
    },
  });

  await ensureRecurringChargesGenerated();

  revalidatePath("/financeiro/recorrentes");
  revalidatePath("/financeiro");
  revalidatePath("/dashboard");
}

export async function toggleRecurringChargeActive(id: string, active: boolean) {
  await prisma.recurringCharge.update({ where: { id }, data: { active } });

  if (active) await ensureRecurringChargesGenerated();

  revalidatePath("/financeiro/recorrentes");
  revalidatePath("/financeiro");
}

export async function deleteRecurringCharge(id: string) {
  await prisma.recurringCharge.delete({ where: { id } });
  revalidatePath("/financeiro/recorrentes");
  revalidatePath("/financeiro");
}
