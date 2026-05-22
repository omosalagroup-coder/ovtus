import { assertCsrf } from "@/lib/csrf";
import { handleApiError, ok } from "@/lib/http";
import { runOperationalJobs } from "@/services/jobs";

export async function POST() {
  try {
    assertCsrf();
    return ok(await runOperationalJobs());
  } catch (error) {
    return handleApiError(error);
  }
}
