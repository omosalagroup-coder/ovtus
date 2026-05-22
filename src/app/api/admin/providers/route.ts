import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { listProviderSettings, saveProviderSettings } from "@/services/provider-settings";

export const dynamic = "force-dynamic";

const schema = z.object({
  provider: z.enum(["monnify", "quickteller", "esim", "dollar-card", "kyc", "email", "sms", "push"]),
  mode: z.enum(["mock", "sandbox", "live"]),
  publicConfig: z.record(z.string()).optional(),
  secrets: z.record(z.string()).optional()
});

export async function GET() {
  try {
    return ok(await listProviderSettings());
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    const saved = await saveProviderSettings(input);
    return ok({ provider: saved.provider, mode: saved.mode, maskedSecrets: saved.maskedSecrets, publicConfig: saved.publicConfig });
  } catch (error) {
    return handleApiError(error);
  }
}
