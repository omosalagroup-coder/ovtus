import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { reference } from "@/lib/security";

const schema = z.object({ transactionId: z.string(), reason: z.string().min(3) });

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    const original = await prisma.transaction.findUniqueOrThrow({ where: { id: input.transactionId } });
    const refund = await prisma.$transaction(async (tx) => {
      await tx.wallet.update({ where: { userId: original.userId }, data: { balance: { increment: original.amount }, version: { increment: 1 } } });
      await tx.transaction.update({ where: { id: original.id }, data: { status: "Reversed" } });
      return tx.transaction.create({
        data: {
          userId: original.userId,
          internalReference: reference("RFD"),
          type: "Refund",
          amount: original.amount,
          narration: input.reason,
          status: "Successful",
          providerResponse: { originalReference: original.internalReference }
        }
      });
    });
    await prisma.auditLog.create({ data: { action: "ADMIN_REFUND_CREATED", entity: "Transaction", entityId: refund.id, metadata: input } });
    return ok(refund);
  } catch (error) {
    return handleApiError(error);
  }
}
