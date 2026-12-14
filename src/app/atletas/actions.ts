"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { Role } from "@/generated/prisma/client";

function parseDate(value: FormDataEntryValue | null): Date | null {
  if (!value || typeof value !== "string" || value.trim() === "") return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

async function requireManager() {
  const session = await auth();
  if (!session?.user || !["ADMIN", "FINANCEIRO"].includes(session.user.role)) {
    throw new Error("Sem permissão");
  }
  return session;
}

export async function createAthlete(formData: FormData) {
  await requireManager();

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "ATLETA") as Role;

  if (!name || !email) throw new Error("Nome e e-mail são obrigatórios");
  if (password.length < 6)
    throw new Error("Senha deve ter ao menos 6 caracteres");

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role,
      oabNumber: String(formData.get("oabNumber") ?? "") || null,
      oabState: String(formData.get("oabState") ?? "") || null,
      cpf: String(formData.get("cpf") ?? "") || null,
      phone: String(formData.get("phone") ?? "") || null,
      birthDate: parseDate(formData.get("birthDate")),
      uniformSize: String(formData.get("uniformSize") ?? "") || null,
      medicalCertDate: parseDate(formData.get("medicalCertDate")),
      medicalCertOk: formData.get("medicalCertOk") === "on",
      notes: String(formData.get("notes") ?? "") || null,
    },
  });

  revalidatePath("/atletas");
  revalidatePath("/dashboard");
}

export async function updateAthleteProfile(id: string, formData: FormData) {
  const session = await auth();
  if (!session?.user) throw new Error("Não autenticado");

  const isManager = ["ADMIN", "FINANCEIRO"].includes(session.user.role);
  const isSelf = session.user.id === id;
  if (!isManager && !isSelf) throw new Error("Sem permissão");

  const name = String(formData.get("name") ?? "").trim();
  if (!name) throw new Error("Nome é obrigatório");

  const data: Record<string, unknown> = {
    name,
    oabNumber: String(formData.get("oabNumber") ?? "") || null,
    oabState: String(formData.get("oabState") ?? "") || null,
    cpf: String(formData.get("cpf") ?? "") || null,
    phone: String(formData.get("phone") ?? "") || null,
    birthDate: parseDate(formData.get("birthDate")),
    uniformSize: String(formData.get("uniformSize") ?? "") || null,
    medicalCertDate: parseDate(formData.get("medicalCertDate")),
    medicalCertOk: formData.get("medicalCertOk") === "on",
    notes: String(formData.get("notes") ?? "") || null,
  };

  if (isManager) {
    data.role = String(formData.get("role") ?? "ATLETA");
    data.active = formData.get("active") === "on";
  }

  await prisma.user.update({ where: { id }, data });

  revalidatePath("/atletas");
  revalidatePath("/dashboard");
}

export async function deleteAthlete(id: string) {
  const session = await requireManager();
  if (session.user.id === id) throw new Error("Você não pode remover a si mesma");
  await prisma.user.delete({ where: { id } });
  revalidatePath("/atletas");
  revalidatePath("/dashboard");
}

export async function resetAthletePassword(id: string, newPassword: string) {
  await requireManager();
  if (newPassword.length < 6)
    throw new Error("Senha deve ter ao menos 6 caracteres");
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id }, data: { passwordHash } });
}
