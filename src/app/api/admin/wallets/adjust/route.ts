import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { reference } from "@/lib/security";

const schema = z.object({
  userId: z.string(),
  amount: z.number(),
  reason: z.string().min(3)
});

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    const result = await prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.update({
        where: { userId: input.userId },
        data: { balance: input.amount >= 0 ? { increment: input.amount } : { decrement: Math.abs(input.amount) }, version: { increment: 1 } }
      });
      const transaction = await tx.transaction.create({
        data: {
          userId: input.userId,
          internalReference: reference("ADJ"),
          type: "WalletAdjustment",
          amount: Math.abs(input.amount),
          narration: input.reason,
          status: "Successful",
          providerResponse: { manualAdjustment: true }
        }
      });
      return { wallet, transaction };
    });
    await prisma.auditLog.create({ data: { action: "ADMIN_WALLET_ADJUSTMENT", entity: "Wallet", entityId: result.wallet.id, metadata: input } });
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
