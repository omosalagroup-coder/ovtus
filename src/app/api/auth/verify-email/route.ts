import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

const schema = z.object({ userId: z.string(), code: z.string().min(3) });

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    await prisma.user.update({ where: { id: input.userId }, data: { emailVerifiedAt: new Date() } });
    await prisma.auditLog.create({ data: { actorId: input.userId, action: "EMAIL_VERIFIED", entity: "User", entityId: input.userId, metadata: { codeUsed: input.code } } });
    return ok({ verified: true });
  } catch (error) {
    return handleApiError(error);
  }
}
