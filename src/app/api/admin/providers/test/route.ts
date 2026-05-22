import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { testProvider } from "@/services/provider-settings";

const schema = z.object({ provider: z.enum(["monnify", "quickteller", "esim", "dollar-card", "kyc", "email", "sms", "push"]) });

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    return ok(await testProvider(input.provider));
  } catch (error) {
    return handleApiError(error);
  }
}
