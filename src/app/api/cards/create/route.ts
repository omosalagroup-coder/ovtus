import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { reference } from "@/lib/security";
import { debitWallet } from "@/services/wallet";
import { assertTransactionPin } from "@/lib/pin";

const schema = z.object({
  userId: z.string(),
  cardName: z.string().min(2).default("Ovtus Dollar Card"),
  cardType: z.enum(["standard", "premium", "business"]).default("standard"),
  transactionPin: z.string().min(4),
  exchangeRate: z.number().positive().default(1600),
  idempotencyKey: z.string().min(8)
});

const cardFees = {
  standard: 2,
  premium: 5,
  business: 10
};

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    await assertTransactionPin(input.userId, input.transactionPin);
    const user = await prisma.user.findUnique({ where: { id: input.userId }, select: { kycStatus: true } });
    if (!user?.kycStatus?.toLowerCase().includes("verified")) {
      throw new Error("KYC verification is required before buying a virtual dollar card");
    }
    const feeUsd = cardFees[input.cardType];
    const feeNgn = feeUsd * input.exchangeRate;
    const transaction = await debitWallet({
      userId: input.userId,
      amount: feeNgn,
      narration: `Virtual dollar card purchase fee $${feeUsd}`,
      type: "DollarCardPurchase",
      idempotencyKey: input.idempotencyKey
    });
    const card = await prisma.$transaction(async (tx) => {
      const created = await tx.dollarCard.create({
        data: {
          userId: input.userId,
          cardName: input.cardName,
          last4: String(Math.floor(1000 + Math.random() * 8999)),
          providerRef: reference("CARD"),
          metadata: { mode: "mock", cardType: input.cardType, panMasked: "4539 **** **** ****", feeUsd, exchangeRate: input.exchangeRate }
        }
      });
      await tx.dollarCardTransaction.create({
        data: {
          cardId: created.id,
          userId: input.userId,
          type: "Purchase",
          amountUsd: feeUsd,
          amountNgn: feeNgn,
          description: `${input.cardType} virtual dollar card purchase`,
          metadata: { transactionId: transaction.id }
        }
      });
      await tx.transaction.update({ where: { id: transaction.id }, data: { status: "Successful", providerResponse: { cardId: created.id, feeUsd, feeNgn, cardType: input.cardType } } });
      return created;
    });
    return ok({ card, feeUsd, feeNgn, transaction });
  } catch (error) {
    return handleApiError(error);
  }
}
