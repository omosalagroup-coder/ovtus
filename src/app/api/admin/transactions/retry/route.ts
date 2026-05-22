import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

const schema = z.object({ transactionId: z.string() });

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    const transaction = await prisma.transaction.update({
      where: { id: input.transactionId },
      data: { status: "Processing", providerResponse: { manualRetryQueued: true, queuedAt: new Date().toISOString() } }
    });
    await prisma.auditLog.create({ data: { action: "ADMIN_TRANSACTION_RETRY", entity: "Transaction", entityId: input.transactionId } });
    return ok(transaction);
  } catch (error) {
    return handleApiError(error);
  }
}
