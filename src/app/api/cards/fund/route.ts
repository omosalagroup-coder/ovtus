import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { debitWallet } from "@/services/wallet";
import { assertTransactionPin } from "@/lib/pin";

const schema = z.object({
  userId: z.string(),
  cardId: z.string(),
  amountUsd: z.number().positive(),
  exchangeRate: z.number().positive().default(1600),
  transactionPin: z.string().min(4),
  idempotencyKey: z.string().min(8)
});

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    await assertTransactionPin(input.userId, input.transactionPin);
    const nairaAmount = input.amountUsd * input.exchangeRate;
    const transaction = await debitWallet({
      userId: input.userId,
      amount: nairaAmount,
      narration: `Dollar card funding $${input.amountUsd}`,
      type: "DollarCardFunding",
      idempotencyKey: input.idempotencyKey
    });
    const card = await prisma.dollarCard.update({
      where: { id: input.cardId },
      data: { balance: { increment: input.amountUsd } }
    });
    await prisma.dollarCardTransaction.create({
      data: {
        cardId: card.id,
        userId: input.userId,
        type: "Funding",
        amountUsd: input.amountUsd,
        amountNgn: nairaAmount,
        description: `Funded card with $${input.amountUsd}`,
        metadata: { transactionId: transaction.id, exchangeRate: input.exchangeRate }
      }
    });
    await prisma.transaction.update({ where: { id: transaction.id }, data: { status: "Successful", providerResponse: { cardId: card.id, amountUsd: input.amountUsd, exchangeRate: input.exchangeRate } } });
    return ok({ card, transaction });
  } catch (error) {
    return handleApiError(error);
  }
}
