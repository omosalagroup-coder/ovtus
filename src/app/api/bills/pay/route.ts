import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { debitWallet } from "@/services/wallet";
import { processBillPayment, validateCustomer } from "@/services/quickteller";
import { sendEmail } from "@/lib/email";
import { assertTransactionPin } from "@/lib/pin";

const schema = z.object({
  userId: z.string(),
  category: z.enum(["Airtime", "Data", "Electricity", "CableTv", "Internet", "Education", "Betting", "Insurance"]),
  provider: z.string(),
  productCode: z.string(),
  customerId: z.string(),
  amount: z.number().positive(),
  transactionPin: z.string().min(4),
  idempotencyKey: z.string().min(8)
});

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    await assertTransactionPin(input.userId, input.transactionPin);
    const customer = await validateCustomer({ provider: input.provider, productCode: input.productCode, customerId: input.customerId });
    const transaction = await debitWallet({
      userId: input.userId,
      amount: input.amount,
      narration: `${input.provider} ${input.category} payment`,
      type: "BillPayment",
      idempotencyKey: input.idempotencyKey
    });
    const provider = await processBillPayment({ ...input, reference: transaction.internalReference });
    const saved = await prisma.transaction.update({
      where: { id: transaction.id },
      data: {
        providerReference: provider.providerReference,
        providerResponse: provider,
        status: provider.status,
        billPayment: {
          create: {
            userId: input.userId,
            category: input.category,
            provider: input.provider,
            productCode: input.productCode,
            customerId: input.customerId,
            customerName: customer.customerName,
            metadata: { customer }
          }
        }
      },
      include: { user: true, billPayment: true }
    });
    await sendEmail(saved.user.email, "Ovtus payment receipt", `<p>${saved.narration} is ${saved.status}.</p>`);
    await prisma.auditLog.create({ data: { actorId: input.userId, action: "BILL_PAYMENT_PROCESSED", entity: "Transaction", entityId: saved.id, metadata: { provider: input.provider, category: input.category } } });
    return ok(saved);
  } catch (error) {
    return handleApiError(error);
  }
}
