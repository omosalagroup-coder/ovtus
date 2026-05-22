import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { transferWallet } from "@/services/wallet";
import { assertTransactionPin } from "@/lib/pin";

const schema = z.object({
  userId: z.string(),
  recipientUserId: z.string(),
  amount: z.number().positive(),
  transactionPin: z.string().min(4),
  idempotencyKey: z.string().min(8)
});

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    await assertTransactionPin(input.userId, input.transactionPin);
    const transaction = await transferWallet({
      senderUserId: input.userId,
      recipientUserId: input.recipientUserId,
      amount: input.amount,
      narration: `Internal transfer to ${input.recipientUserId}`,
      idempotencyKey: input.idempotencyKey
    });
    return ok(transaction);
  } catch (error) {
    return handleApiError(error);
  }
}
