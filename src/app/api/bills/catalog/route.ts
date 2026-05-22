import { ok } from "@/lib/http";
import { getBillCatalog } from "@/services/quickteller";

export async function GET() {
  return ok(await getBillCatalog());
}
