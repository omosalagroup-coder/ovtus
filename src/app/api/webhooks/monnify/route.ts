import { fail, handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { verifyMonnifySignature } from "@/lib/security";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("monnify-signature");
    if (!verifyMonnifySignature(rawBody, signature)) {
      return fail("Invalid webhook signature", 401);
    }
    const payload = JSON.parse(rawBody);
    const reference = payload?.eventData?.paymentReference ?? payload?.paymentReference;
    const status = payload?.eventType?.includes("SUCCESS") ? "Successful" : payload?.eventType?.includes("REVERS") ? "Reversed" : "Failed";

    await prisma.providerResponse.create({
      data: { provider: "monnify", reference: reference ?? "unknown", status, rawPayload: payload, processedAt: new Date() }
    });

    if (reference) {
      await prisma.transaction.updateMany({
        where: { providerReference: reference },
        data: { status, providerResponse: payload }
      });
    }
    return ok({ received: true, status });
  } catch (error) {
    return handleApiError(error);
  }
}
