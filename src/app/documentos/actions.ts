"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { DocumentCategory } from "@/generated/prisma/client";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_SIZE = 20 * 1024 * 1024; // 20MB
const useBlobStorage = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

async function saveFile(file: File, safeName: string) {
  if (useBlobStorage) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`documentos/${safeName}`, file, {
      access: "public",
      addRandomSuffix: false,
    });
    return blob.url;
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(UPLOAD_DIR, safeName), buffer);
  return `/uploads/${safeName}`;
}

async function deleteFile(fileUrl: string) {
  if (useBlobStorage) {
    const { del } = await import("@vercel/blob");
    await del(fileUrl).catch(() => {});
    return;
  }

  const filePath = path.join(process.cwd(), "public", fileUrl);
  await unlink(filePath).catch(() => {});
}

export async function uploadDocument(formData: FormData) {
  const session = await auth();
  if (!session?.user) throw new Error("Não autenticado");

  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "OUTRO") as DocumentCategory;
  const file = formData.get("file") as File | null;

  if (!title) throw new Error("Título é obrigatório");
  if (!file || file.size === 0) throw new Error("Selecione um arquivo");
  if (file.size > MAX_SIZE) throw new Error("Arquivo muito grande (máx. 20MB)");

  const ext = path.extname(file.name).slice(0, 10);
  const safeName = `${randomUUID()}${ext}`;
  const fileUrl = await saveFile(file, safeName);

  await prisma.document.create({
    data: {
      title,
      category,
      fileName: file.name,
      fileUrl,
      uploadedById: session.user.id,
    },
  });

  revalidatePath("/documentos");
}

export async function deleteDocument(id: string) {
  const session = await auth();
  if (!session?.user) throw new Error("Não autenticado");

  const doc = await prisma.document.findUnique({ where: { id } });
  if (!doc) return;

  const isManager = ["ADMIN", "FINANCEIRO"].includes(session.user.role);
  if (!isManager && doc.uploadedById !== session.user.id) {
    throw new Error("Sem permissão");
  }

  await prisma.document.delete({ where: { id } });
  await deleteFile(doc.fileUrl);

  revalidatePath("/documentos");
}
