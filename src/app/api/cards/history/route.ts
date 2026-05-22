import { z } from "zod";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

const schema = z.object({ cardId: z.string() });

export async function POST(request: Request) {
  try {
    const input = schema.parse(await request.json());
    const history = await prisma.dollarCardTransaction.findMany({ where: { cardId: input.cardId }, orderBy: { createdAt: "desc" }, take: 20 });
    return ok(history);
  } catch (error) {
    return handleApiError(error);
  }
}
