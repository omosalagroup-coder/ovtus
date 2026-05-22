import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { validateCustomer } from "@/services/quickteller";

const schema = z.object({
  provider: z.string().min(2),
  productCode: z.string().optional(),
  customerId: z.string().min(3)
});

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    const customer = await validateCustomer(input);
    return ok(customer);
  } catch (error) {
    return handleApiError(error);
  }
}
