import { prisma } from "@/lib/prisma";

function currentPeriodKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function currentPeriodDueDate(dayOfMonth: number): Date {
  const now = new Date();
  const day = Math.min(Math.max(dayOfMonth, 1), 28);
  return new Date(now.getFullYear(), now.getMonth(), day);
}

export async function ensureRecurringChargesGenerated() {
  const periodKey = currentPeriodKey();

  const charges = await prisma.recurringCharge.findMany({
    where: { active: true },
  });

  for (const charge of charges) {
    let payerIds: string[];

    if (charge.scope === "INDIVIDUAL") {
      payerIds = charge.payerId ? [charge.payerId] : [];
    } else {
      const members = await prisma.user.findMany({
        where: { active: true },
        select: { id: true },
      });
      payerIds = members.map((m) => m.id);
    }

    if (payerIds.length === 0) continue;

    const dueDate = currentPeriodDueDate(charge.dayOfMonth);

    const existing = await prisma.financeEntry.findMany({
      where: { recurringChargeId: charge.id, periodKey },
      select: { payerId: true },
    });
    const existingPayerIds = new Set(existing.map((e) => e.payerId));

    const missingPayerIds = payerIds.filter((id) => !existingPayerIds.has(id));
    if (missingPayerIds.length === 0) continue;

    await prisma.financeEntry.createMany({
      data: missingPayerIds.map((payerId) => ({
        type: charge.type,
        description: charge.description,
        amount: charge.amount,
        category: charge.category,
        dueDate,
        payerId,
        recurringChargeId: charge.id,
        periodKey,
      })),
      skipDuplicates: true,
    });
  }
}
