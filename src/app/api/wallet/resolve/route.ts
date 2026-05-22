import { z } from "zod";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

const schema = z.object({ query: z.string().min(3) });

export async function POST(request: Request) {
  try {
    const input = schema.parse(await request.json());
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: input.query.toLowerCase() },
          { phone: input.query },
          { referralCode: input.query.toUpperCase() }
        ]
      },
      select: { id: true, name: true, email: true, phone: true, referralCode: true }
    });
    if (!user) throw new Error("Recipient not found");
    return ok(user);
  } catch (error) {
    return handleApiError(error);
  }
}
