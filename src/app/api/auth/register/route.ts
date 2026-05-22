import { cookies } from "next/headers";
import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { ok, handleApiError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { hashSecret, reference, signSession } from "@/lib/security";
import { sendEmail } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(8)
});

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    rateLimit(`register:${input.email}`, 5, 60_000);
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email.toLowerCase(),
        phone: input.phone,
        passwordHash: await hashSecret(input.password),
        referralCode: reference("REF"),
        wallet: { create: { balance: 0 } },
        notifications: { create: { channel: "email", title: "Welcome to Ovtus", body: "Verify your email to unlock wallet funding." } }
      }
    });
    const token = await signSession({ userId: user.id, role: user.role });
    cookies().set("ovtus_session", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
    await sendEmail(user.email, "Welcome to Ovtus", "<p>Your Ovtus account is ready. Please verify your email.</p>");
    await prisma.auditLog.create({ data: { actorId: user.id, action: "USER_REGISTERED", entity: "User", entityId: user.id } });
    return ok({ userId: user.id, email: user.email });
  } catch (error) {
    return handleApiError(error);
  }
}
