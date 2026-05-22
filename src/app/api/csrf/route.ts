import { ensureCsrfToken } from "@/lib/csrf";
import { ok } from "@/lib/http";

export async function GET() {
  return ok({ token: ensureCsrfToken() });
}
