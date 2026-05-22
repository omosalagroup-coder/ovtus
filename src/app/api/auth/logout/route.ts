import { cookies } from "next/headers";
import { ok } from "@/lib/http";

export async function POST() {
  cookies().delete("ovtus_session");
  return ok({ loggedOut: true });
}
