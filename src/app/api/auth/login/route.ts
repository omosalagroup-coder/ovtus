import { cookies } from "next/headers";
import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { fail, handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { signSession, verifySecret } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    rateLimit(`login:${input.email}`, 8, 60_000);
    const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
    if (!user || !(await verifySecret(input.password, user.passwordHash))) {
      return fail("Invalid email or password", 401);
    }
    const token = await signSession({ userId: user.id, role: user.role });
    cookies().set("ovtus_session", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
    await prisma.auditLog.create({ data: { actorId: user.id, action: "USER_LOGIN", entity: "User", entityId: user.id } });
    return ok({ userId: user.id, role: user.role });
  } catch (error) {
    return handleApiError(error);
  }
}
