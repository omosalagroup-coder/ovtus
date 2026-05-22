const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Password123!", 12);
  const pinHash = await bcrypt.hash("1234", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@ovtus.test" },
    update: {},
    create: {
      name: "Adaeze Ovtus",
      email: "demo@ovtus.test",
      phone: "08030000001",
      passwordHash,
      transactionPinHash: pinHash,
      emailVerifiedAt: new Date(),
      referralCode: "OVT-ADE-481",
      wallet: { create: { balance: 284920.5 } },
      notifications: {
        create: [
          { channel: "email", title: "Monnify virtual account ready", body: "Your wallet funding channel is active." },
          { channel: "push", title: "Referral reward unlocked", body: "A referral completed their first bill payment." }
        ]
      },
      savings: { create: { name: "Rainy Day", balance: 62400, target: 250000, cadence: "Weekly", history: [{ amount: 5000, type: "autosave" }] } },
      loans: { create: { offerName: "Starter Credit", principal: 50000, outstanding: 50000, interestRate: 4.5, repaymentInfo: { tenor: "30 days" } } },
      investments: { create: { assetName: "Treasury Income Fund", category: "Fixed income", amount: 100000, estimatedRoi: 12.5 } }
      ,
      dollarCards: { create: { cardName: "Ovtus Standard Virtual ATM Card", last4: "4810", balance: 25, providerRef: "CARD-DEMO-001", metadata: { mode: "seed", cardType: "standard" } } }
    }
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@ovtus.test" },
    update: { role: "ADMIN" },
    create: {
      name: "Ovtus Admin",
      email: "admin@ovtus.test",
      passwordHash,
      transactionPinHash: pinHash,
      emailVerifiedAt: new Date(),
      role: "ADMIN",
      referralCode: "OVT-ADM-001",
      wallet: { create: { balance: 500000 } }
    }
  });

  await prisma.admin.upsert({
    where: { userId: admin.id },
    update: { active: true },
    create: { userId: admin.id, scope: "super-admin", active: true }
  });

  await prisma.transaction.upsert({
    where: { internalReference: "OVT-DEMO-001" },
    update: {},
    create: {
      userId: user.id,
      internalReference: "OVT-DEMO-001",
      providerReference: "QTK-DEMO-001",
      type: "BillPayment",
      amount: 18400,
      charges: 100,
      commission: 220,
      status: "Successful",
      narration: "IKEDC Electricity payment",
      providerResponse: { mocked: true }
    }
  });

  await prisma.providerCredential.upsert({
    where: { provider: "monnify" },
    update: {},
    create: {
      provider: "monnify",
      mode: "mock",
      publicConfig: { baseUrl: "https://sandbox.monnify.com" },
      maskedSecrets: { apiKey: "mock****key" }
    }
  });

  console.log("Seeded Ovtus demo user demo@ovtus.test and admin admin@ovtus.test with password Password123! and PIN 1234");
}

main().finally(async () => prisma.$disconnect());
