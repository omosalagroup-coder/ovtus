import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

const schema = z.object({ cardId: z.string(), freeze: z.boolean() });

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    const card = await prisma.dollarCard.update({ where: { id: input.cardId }, data: { status: input.freeze ? "Frozen" : "Active" } });
    return ok(card);
  } catch (error) {
    return handleApiError(error);
  }
}
