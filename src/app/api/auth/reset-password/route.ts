import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { hashSecret } from "@/lib/security";

const schema = z.object({ email: z.string().email(), password: z.string().min(8), code: z.string().min(3) });

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    const user = await prisma.user.update({
      where: { email: input.email.toLowerCase() },
      data: { passwordHash: await hashSecret(input.password) }
    });
    await prisma.auditLog.create({ data: { actorId: user.id, action: "PASSWORD_RESET_COMPLETED", entity: "User", entityId: user.id, metadata: { codeUsed: input.code } } });
    return ok({ reset: true });
  } catch (error) {
    return handleApiError(error);
  }
}
