import "server-only";
import { cookies, headers } from "next/headers";
import { reference } from "@/lib/security";

export function ensureCsrfToken() {
  const existing = cookies().get("ovtus_csrf")?.value;
  if (existing) return existing;
  const token = reference("CSRF");
  cookies().set("ovtus_csrf", token, { sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
  return token;
}

export function assertCsrf() {
  if (process.env.NODE_ENV === "test") return;
  const token = cookies().get("ovtus_csrf")?.value;
  const header = headers().get("x-csrf-token");
  if (!token || !header || token !== header) {
    throw new Error("Invalid security token");
  }
}
