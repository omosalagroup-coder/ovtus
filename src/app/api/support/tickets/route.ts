import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

const schema = z.object({ userId: z.string().optional(), subject: z.string().min(3), message: z.string().min(3) });

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    const ticket = await prisma.supportTicket.create({
      data: { userId: input.userId, subject: input.subject, messages: [{ from: "user", body: input.message, at: new Date().toISOString() }] }
    });
    return ok(ticket);
  } catch (error) {
    return handleApiError(error);
  }
}
