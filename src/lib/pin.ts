import "server-only";
import { prisma } from "@/lib/prisma";
import { verifySecret } from "@/lib/security";

export async function assertTransactionPin(userId: string, pin: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { transactionPinHash: true } });
  if (!user?.transactionPinHash) {
    throw new Error("Transaction PIN has not been created");
  }
  const valid = await verifySecret(pin, user.transactionPinHash);
  if (!valid) {
    throw new Error("Invalid transaction PIN");
  }
}
