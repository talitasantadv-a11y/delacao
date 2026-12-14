"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { TaskStatus } from "@/generated/prisma/client";

function parseDate(value: FormDataEntryValue | null): Date | null {
  if (!value || typeof value !== "string" || value.trim() === "") return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

function parseAssigneeIds(formData: FormData): string[] {
  return formData
    .getAll("assigneeIds")
    .map((v) => String(v))
    .filter(Boolean);
}

export async function createTask(formData: FormData) {
  const session = await auth();
  if (!session?.user) throw new Error("Não autenticado");

  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("Título é obrigatório");

  await prisma.task.create({
    data: {
      title,
      description: String(formData.get("description") ?? "") || null,
      dueDate: parseDate(formData.get("dueDate")),
      category: String(formData.get("category") ?? "") || null,
      assignees: { connect: parseAssigneeIds(formData).map((id) => ({ id })) },
      createdById: session.user.id,
    },
  });

  revalidatePath("/tarefas");
  revalidatePath("/dashboard");
}

export async function updateTask(id: string, formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) throw new Error("Título é obrigatório");

  await prisma.task.update({
    where: { id },
    data: {
      title,
      description: String(formData.get("description") ?? "") || null,
      dueDate: parseDate(formData.get("dueDate")),
      category: String(formData.get("category") ?? "") || null,
      assignees: { set: parseAssigneeIds(formData).map((id) => ({ id })) },
    },
  });

  revalidatePath("/tarefas");
  revalidatePath("/dashboard");
}

export async function updateTaskStatus(id: string, status: TaskStatus) {
  await prisma.task.update({ where: { id }, data: { status } });
  revalidatePath("/tarefas");
  revalidatePath("/dashboard");
}

export async function deleteTask(id: string) {
  await prisma.task.delete({ where: { id } });
  revalidatePath("/tarefas");
  revalidatePath("/dashboard");
}
