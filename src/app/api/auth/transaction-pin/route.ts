import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { hashSecret } from "@/lib/security";

const schema = z.object({
  userId: z.string(),
  pin: z.string().regex(/^\d{4,6}$/)
});

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    await prisma.user.update({
      where: { id: input.userId },
      data: { transactionPinHash: await hashSecret(input.pin) }
    });
    await prisma.auditLog.create({ data: { actorId: input.userId, action: "TRANSACTION_PIN_SET", entity: "User", entityId: input.userId } });
    return ok({ saved: true });
  } catch (error) {
    return handleApiError(error);
  }
}
