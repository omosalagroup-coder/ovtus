import "server-only";
import { prisma } from "@/lib/prisma";
import { reference } from "@/lib/security";

export async function debitWallet(input: {
  userId: string;
  amount: number;
  narration: string;
  type: "BillPayment" | "EsimPurchase" | "InternalTransfer" | "DollarCardFunding" | "DollarCardPurchase" | "BankTransfer";
  idempotencyKey: string;
}) {
  return prisma.$transaction(async (tx) => {
    const wallet = await tx.wallet.findUnique({ where: { userId: input.userId } });
    if (!wallet) throw new Error("Wallet not found");
    if (Number(wallet.balance) < input.amount) throw new Error("Insufficient wallet balance");
    const existing = await tx.transaction.findUnique({ where: { idempotencyKey: input.idempotencyKey } });
    if (existing) return existing;
    await tx.wallet.update({
      where: { userId: input.userId },
      data: { balance: { decrement: input.amount }, version: { increment: 1 } }
    });
    return tx.transaction.create({
      data: {
        userId: input.userId,
        internalReference: reference("OVT"),
        idempotencyKey: input.idempotencyKey,
        type: input.type,
        amount: input.amount,
        narration: input.narration,
        status: "Processing"
      }
    });
  });
}

export async function transferWallet(input: {
  senderUserId: string;
  recipientUserId: string;
  amount: number;
  narration: string;
  idempotencyKey: string;
}) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.transaction.findUnique({ where: { idempotencyKey: input.idempotencyKey } });
    if (existing) return existing;
    const senderWallet = await tx.wallet.findUnique({ where: { userId: input.senderUserId } });
    if (!senderWallet) throw new Error("Sender wallet not found");
    if (Number(senderWallet.balance) < input.amount) throw new Error("Insufficient wallet balance");
    await tx.wallet.update({ where: { userId: input.senderUserId }, data: { balance: { decrement: input.amount }, version: { increment: 1 } } });
    await tx.wallet.update({ where: { userId: input.recipientUserId }, data: { balance: { increment: input.amount }, version: { increment: 1 } } });
    const debit = await tx.transaction.create({
      data: {
        userId: input.senderUserId,
        internalReference: reference("SND"),
        idempotencyKey: input.idempotencyKey,
        type: "InternalTransfer",
        amount: input.amount,
        narration: input.narration,
        status: "Successful"
      }
    });
    await tx.transaction.create({
      data: {
        userId: input.recipientUserId,
        internalReference: reference("RCV"),
        type: "InternalTransfer",
        amount: input.amount,
        narration: `Received: ${input.narration}`,
        status: "Successful",
        providerResponse: { linkedTransfer: debit.internalReference }
      }
    });
    return debit;
  });
}
