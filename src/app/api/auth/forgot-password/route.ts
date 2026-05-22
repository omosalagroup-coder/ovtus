import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { reference } from "@/lib/security";
import { sendEmail } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({ email: z.string().email() });

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    rateLimit(`forgot:${input.email}`, 5, 60_000);
    const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
    const resetCode = reference("RST");
    if (user) {
      await prisma.auditLog.create({ data: { actorId: user.id, action: "PASSWORD_RESET_REQUESTED", entity: "User", entityId: user.id, metadata: { resetCode } } });
      await sendEmail(user.email, "Reset your Ovtus password", `<p>Use this reset code: <strong>${resetCode}</strong></p>`);
    }
    return ok({ sent: true });
  } catch (error) {
    return handleApiError(error);
  }
}
