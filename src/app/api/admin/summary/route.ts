import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [users, transactions, failed, wallets] = await Promise.all([
      prisma.user.count(),
      prisma.transaction.aggregate({ _sum: { amount: true, commission: true }, _count: true }),
      prisma.transaction.count({ where: { status: "Failed" } }),
      prisma.wallet.aggregate({ _sum: { balance: true } })
    ]);
    return ok({
      activeUsers: users,
      transactionCount: transactions._count,
      grossVolume: Number(transactions._sum.amount ?? 0),
      commission: Number(transactions._sum.commission ?? 0),
      failedTransactions: failed,
      walletFloat: Number(wallets._sum.balance ?? 0),
      modules: ["users", "transactions", "wallets", "providers", "refunds", "support", "fraud"]
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("Can't reach database server")) {
      return ok({
        activeUsers: 0,
        transactionCount: 0,
        grossVolume: 0,
        commission: 0,
        failedTransactions: 0,
        walletFloat: 0,
        modules: ["users", "transactions", "wallets", "providers", "refunds", "support", "fraud"],
        database: "offline"
      });
    }
    return handleApiError(error);
  }
}
