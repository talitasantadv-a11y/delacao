import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });

const ADMIN_EMAIL = "talitasant.adv@gmail.com";
const ADMIN_PASSWORD = "Delacao@2026";

async function main() {
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

  const admin = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {},
    create: {
      name: "Talita",
      email: ADMIN_EMAIL,
      passwordHash,
      role: "ADMIN",
    },
  });

  const taskCount = await prisma.task.count();
  if (taskCount === 0) {
    await prisma.task.createMany({
      data: [
        {
          title: "Mandar fazer uniforme de passeio",
          category: "Uniforme",
          createdById: admin.id,
        },
        {
          title: "Passagens dos Técnicos",
          category: "Viagem",
          createdById: admin.id,
        },
        {
          title: "Situação da Jaque",
          description:
            "Conversar com a Iza — quem sabe ela topa a missão de desenrolar isso.",
          category: "Time",
          createdById: admin.id,
        },
        {
          title: "Lembrar todas do atestado médico de aptidão física",
          category: "Documentação",
          createdById: admin.id,
        },
        {
          title: "Fechamento de patrocínios uniforme de jogo",
          description:
            "Apurar o valor para abatimento na meta das rifas.",
          dueDate: new Date("2026-08-31"),
          category: "Patrocínio",
          createdById: admin.id,
        },
        {
          title: "Mandar fazer uniforme de jogo",
          description: "Até a 1ª semana de setembro.",
          dueDate: new Date("2026-09-07"),
          category: "Uniforme",
          createdById: admin.id,
        },
        {
          title: "Fechamento das rifas",
          dueDate: new Date("2026-09-21"),
          category: "Rifas",
          createdById: admin.id,
        },
        {
          title: "Envio da documentação de todos e inscrição",
          category: "Documentação",
          createdById: admin.id,
        },
        {
          title: "Retirada e distribuição dos uniformes de jogo",
          description: "Prevista para novembro.",
          category: "Uniforme",
          createdById: admin.id,
        },
      ],
    });
  }

  const financeCount = await prisma.financeEntry.count();
  if (financeCount === 0) {
    await prisma.financeEntry.createMany({
      data: [
        {
          type: "PAGAR",
          description: "Parcela hotel",
          amount: 0,
          dueDate: new Date("2026-08-20"),
          category: "Hospedagem",
        },
        {
          type: "PAGAR",
          description: "Parcela inscrição — agosto",
          amount: 0,
          category: "Inscrição",
        },
        {
          type: "PAGAR",
          description: "Parcela final inscrição — setembro",
          amount: 0,
          category: "Inscrição",
        },
        {
          type: "PAGAR",
          description: "Parcela hotel",
          amount: 0,
          dueDate: new Date("2026-10-15"),
          category: "Hospedagem",
        },
        {
          type: "PAGAR",
          description: "Pagamento dos Técnicos",
          amount: 0,
          dueDate: new Date("2026-11-04"),
          category: "Técnicos",
          notes:
            "Geralmente pago na semana anterior à viagem (04 ou 11/11).",
        },
        {
          type: "RECEBER",
          description: "Rifas",
          amount: 0,
          dueDate: new Date("2026-09-21"),
          category: "Rifas",
          notes: "Fechamento das rifas em 21/09.",
        },
        {
          type: "RECEBER",
          description: "Patrocínios uniforme de jogo",
          amount: 0,
          dueDate: new Date("2026-08-31"),
          category: "Patrocínio",
        },
      ],
    });
  }

  console.log("Seed concluído.");
  console.log(`Login admin: ${ADMIN_EMAIL} / senha provisória: ${ADMIN_PASSWORD}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
