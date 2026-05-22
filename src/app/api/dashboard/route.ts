import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

const fallbackUserId = "demo";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return ok({
        user: { id: fallbackUserId, name: "Adaeze", email: "demo@ovtus.test", kycStatus: "Tier 1 verified" },
        wallet: { balance: 284920.5, currency: "NGN" },
        transactions: [],
        notifications: [],
        savings: [],
        loans: [],
        investments: []
      });
    }
    const [transactions, notifications, savings, loans, investments] = await Promise.all([
      prisma.transaction.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 8 }),
      prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 5 }),
      prisma.saving.findMany({ where: { userId: user.id } }),
      prisma.loan.findMany({ where: { userId: user.id } }),
      prisma.investment.findMany({ where: { userId: user.id } })
    ]);
    return ok({
      user: { id: user.id, name: user.name, email: user.email, kycStatus: user.kycStatus, referralCode: user.referralCode },
      wallet: user.wallet ? { balance: Number(user.wallet.balance), currency: user.wallet.currency } : null,
      transactions,
      notifications,
      savings,
      loans,
      investments
    });
  } catch (error) {
    return handleApiError(error);
  }
}
