
import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const tiers = [
    {
      name: "Starter",
      minMonthlySales: new Prisma.Decimal("0"),
      commissionRate: new Prisma.Decimal("5.00"),
    },
    {
      name: "Growth",
      minMonthlySales: new Prisma.Decimal("1000000"),
      commissionRate: new Prisma.Decimal("4.00"),
    },
    {
      name: "Professional",
      minMonthlySales: new Prisma.Decimal("5000000"),
      commissionRate: new Prisma.Decimal("3.00"),
    },
    {
      name: "Enterprise",
      minMonthlySales: new Prisma.Decimal("10000000"),
      commissionRate: new Prisma.Decimal("2.00"),
    },
  ];

  for (const tier of tiers) {
    await prisma.commissionTier.upsert({
      where: { name: tier.name },
      update: {
        minMonthlySales: tier.minMonthlySales,
        commissionRate: tier.commissionRate,
        active: true,
      },
      create: {
        ...tier,
        active: true,
      },
    });
  }

  console.log("Commission tiers seeded successfully.");
}

main()
  .catch((error) => {
    console.error("Error seeding commission tiers:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
