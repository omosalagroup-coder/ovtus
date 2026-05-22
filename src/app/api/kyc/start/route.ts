import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";

const schema = z.object({ userId: z.string(), bvn: z.string().min(10).optional(), nin: z.string().min(10).optional() });

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    await prisma.auditLog.create({ data: { actorId: input.userId, action: "KYC_STARTED", entity: "User", entityId: input.userId, metadata: { bvnProvided: Boolean(input.bvn), ninProvided: Boolean(input.nin) } } });
    return ok({ status: "Pending review", provider: "mock-kyc" });
  } catch (error) {
    return handleApiError(error);
  }
}
