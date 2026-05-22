import { ok } from "@/lib/http";
import { getSessionUser } from "@/lib/session";

export async function GET() {
  const user = await getSessionUser();
  return ok(user ? {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    kycStatus: user.kycStatus,
    wallet: user.wallet ? { balance: Number(user.wallet.balance), currency: user.wallet.currency } : null
  } : null);
}
