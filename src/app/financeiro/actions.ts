"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { FinanceStatus, FinanceType } from "@/generated/prisma/client";

function parseDate(value: FormDataEntryValue | null): Date | null {
  if (!value || typeof value !== "string" || value.trim() === "") return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

export async function createFinanceEntry(formData: FormData) {
  const description = String(formData.get("description") ?? "").trim();
  const amountRaw = String(formData.get("amount") ?? "").replace(",", ".");
  const amount = parseFloat(amountRaw);
  const type = String(formData.get("type") ?? "PAGAR") as FinanceType;

  if (!description) throw new Error("Descrição é obrigatória");
  if (isNaN(amount)) throw new Error("Valor inválido");

  await prisma.financeEntry.create({
    data: {
      description,
      amount,
      type,
      dueDate: parseDate(formData.get("dueDate")),
      category: String(formData.get("category") ?? "") || null,
      notes: String(formData.get("notes") ?? "") || null,
      payerId: String(formData.get("payerId") ?? "") || null,
    },
  });

  revalidatePath("/financeiro");
  revalidatePath("/dashboard");
}

export async function updateFinanceEntry(id: string, formData: FormData) {
  const description = String(formData.get("description") ?? "").trim();
  const amountRaw = String(formData.get("amount") ?? "").replace(",", ".");
  const amount = parseFloat(amountRaw);
  const type = String(formData.get("type") ?? "PAGAR") as FinanceType;

  if (!description) throw new Error("Descrição é obrigatória");
  if (isNaN(amount)) throw new Error("Valor inválido");

  await prisma.financeEntry.update({
    where: { id },
    data: {
      description,
      amount,
      type,
      dueDate: parseDate(formData.get("dueDate")),
      category: String(formData.get("category") ?? "") || null,
      notes: String(formData.get("notes") ?? "") || null,
      payerId: String(formData.get("payerId") ?? "") || null,
    },
  });

  revalidatePath("/financeiro");
  revalidatePath("/dashboard");
}

export async function updateFinanceStatus(id: string, status: FinanceStatus) {
  await prisma.financeEntry.update({
    where: { id },
    data: {
      status,
      paidDate: status === "PAGO" ? new Date() : null,
    },
  });
  revalidatePath("/financeiro");
  revalidatePath("/dashboard");
}

export async function deleteFinanceEntry(id: string) {
  await prisma.financeEntry.delete({ where: { id } });
  revalidatePath("/financeiro");
  revalidatePath("/dashboard");
}
