import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { debitWallet } from "@/services/wallet";
import { assertTransactionPin } from "@/lib/pin";
import { reference } from "@/lib/security";

const schema = z.object({
  userId: z.string(),
  bankCode: z.string().min(2),
  accountNumber: z.string().min(10),
  accountName: z.string().min(2),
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
      narration: `Bank transfer to ${input.accountName}`,
      type: "BankTransfer",
      idempotencyKey: input.idempotencyKey
    });
    return ok({
      ...transaction,
      providerReference: reference("MONTRF"),
      provider: "monnify-transfer-mock",
      recipient: { bankCode: input.bankCode, accountNumber: input.accountNumber, accountName: input.accountName }
    });
  } catch (error) {
    return handleApiError(error);
  }
}
