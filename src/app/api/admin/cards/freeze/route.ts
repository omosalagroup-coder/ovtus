import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

const schema = z.object({ cardId: z.string(), freeze: z.boolean(), reason: z.string().min(3).default("Admin action") });

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    const card = await prisma.dollarCard.update({ where: { id: input.cardId }, data: { status: input.freeze ? "Frozen" : "Active" } });
    await prisma.auditLog.create({ data: { action: input.freeze ? "ADMIN_CARD_FREEZE" : "ADMIN_CARD_UNFREEZE", entity: "DollarCard", entityId: card.id, metadata: { reason: input.reason } } });
    return ok(card);
  } catch (error) {
    return handleApiError(error);
  }
}
