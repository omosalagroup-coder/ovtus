import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [users, transactions, wallets, cards, esimOrders, tickets, apiLogs] = await Promise.all([
      prisma.user.findMany({ take: 20, orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, role: true, kycStatus: true, createdAt: true } }),
      prisma.transaction.findMany({ take: 20, orderBy: { createdAt: "desc" } }),
      prisma.wallet.findMany({ take: 20, orderBy: { updatedAt: "desc" } }),
      prisma.dollarCard.findMany({ take: 20, orderBy: { updatedAt: "desc" }, include: { transactions: { take: 5, orderBy: { createdAt: "desc" } } } }),
      prisma.esimOrder.findMany({ take: 20, orderBy: { createdAt: "desc" } }),
      prisma.supportTicket.findMany({ take: 20, orderBy: { updatedAt: "desc" } }),
      prisma.apiLog.findMany({ take: 20, orderBy: { createdAt: "desc" } })
    ]);
    return ok({ users, transactions, wallets, cards, esimOrders, tickets, apiLogs });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("Can't reach database server")) {
      return ok({ users: [], transactions: [], wallets: [], cards: [], esimOrders: [], tickets: [], apiLogs: [], database: "offline" });
    }
    return handleApiError(error);
  }
}
