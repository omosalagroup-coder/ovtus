import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { debitWallet } from "@/services/wallet";
import { purchaseEsim } from "@/services/esim";
import { sendEmail } from "@/lib/email";
import { assertTransactionPin } from "@/lib/pin";

const schema = z.object({
  userId: z.string(),
  planCode: z.string(),
  email: z.string().email(),
  amount: z.number().positive(),
  transactionPin: z.string().min(4),
  idempotencyKey: z.string().min(8)
});

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    await assertTransactionPin(input.userId, input.transactionPin);
    const transaction = await debitWallet({
      userId: input.userId,
      amount: input.amount,
      narration: `eSIM purchase ${input.planCode}`,
      type: "EsimPurchase",
      idempotencyKey: input.idempotencyKey
    });
    const esim = await purchaseEsim({ planCode: input.planCode, email: input.email });
    const saved = await prisma.transaction.update({
      where: { id: transaction.id },
      data: {
        providerReference: esim.providerReference,
        providerResponse: esim,
        status: "Successful",
        esimOrder: {
          create: {
            userId: input.userId,
            planCode: esim.code,
            planName: esim.name,
            country: esim.country,
            region: esim.region,
            email: input.email,
            qrCodeDataUrl: esim.qrCodeDataUrl,
            activationCode: esim.activationCode,
            temporary: esim.temporary,
            providerPayload: esim
          }
        }
      }
    });
    await sendEmail(input.email, "Your Ovtus eSIM is ready", `<p>Activation code: ${esim.activationCode}</p><img src="${esim.qrCodeDataUrl}" alt="eSIM QR code" />`);
    await prisma.auditLog.create({ data: { actorId: input.userId, action: "ESIM_PURCHASED", entity: "Transaction", entityId: saved.id, metadata: { planCode: input.planCode } } });
    return ok(saved);
  } catch (error) {
    return handleApiError(error);
  }
}
