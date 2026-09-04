export const TASK_STATUS_LABELS: Record<string, string> = {
  PENDENTE: "Pendente",
  EM_ANDAMENTO: "Em andamento",
  CONCLUIDA: "Concluída",
};

export const FINANCE_TYPE_LABELS: Record<string, string> = {
  PAGAR: "A pagar",
  RECEBER: "A receber",
};

export const FINANCE_STATUS_LABELS: Record<string, string> = {
  PENDENTE: "Pendente",
  PAGO: "Pago",
  ATRASADO: "Atrasado",
  CANCELADO: "Cancelado",
};

export const DOCUMENT_CATEGORY_LABELS: Record<string, string> = {
  REGIMENTO_INTERNO: "Regimento Interno do Time",
  REGIMENTO_COMPETICAO: "Regimento de Competições",
  OUTRO: "Outro",
};

export const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administradora",
  FINANCEIRO: "Financeiro",
  ATLETA: "Atleta",
};

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

export function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
