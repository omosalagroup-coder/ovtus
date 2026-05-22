import { ok } from "@/lib/http";
import { esimPlans } from "@/services/esim";

export async function GET() {
  return ok(esimPlans);
}
