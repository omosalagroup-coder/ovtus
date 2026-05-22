import { ok } from "@/lib/http";

export async function GET() {
  return ok([
    { provider: "Monnify", status: "Mock ready", latencyMs: 180, scope: "Wallet funding, virtual accounts, transfers" },
    { provider: "Quickteller/Interswitch", status: "Adapter ready", latencyMs: 240, scope: "Bills validation, payment advice, status" },
    { provider: "eSIM Provider", status: "Mock ready", latencyMs: 160, scope: "Plans, QR code, activation" },
    { provider: "Dollar Card Provider", status: "Mock ready", latencyMs: 210, scope: "Create, fund, freeze, transactions" }
  ]);
}
