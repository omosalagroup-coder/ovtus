import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { initializeWalletFunding } from "@/services/monnify";

const schema = z.object({
  userId: z.string(),
  email: z.string().email(),
  name: z.string(),
  amount: z.number().positive()
});

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    const funding = await initializeWalletFunding(input);
    return ok(funding);
  } catch (error) {
    return handleApiError(error);
  }
}
