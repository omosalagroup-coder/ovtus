import { z } from "zod";
import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { sendNotification } from "@/services/notifications";

const schema = z.object({
  userId: z.string().optional(),
  email: z.string().email().optional(),
  channel: z.enum(["email", "sms", "push"]),
  title: z.string().min(2),
  body: z.string().min(2)
});

export async function POST(request: Request) {
  try {
    assertCsrf();
    const input = schema.parse(await request.json());
    const result = await sendNotification(input);
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
