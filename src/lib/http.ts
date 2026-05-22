import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init);
}

export function fail(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ ok: false, error: message, details }, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return fail("Validation failed", 422, error.flatten());
  }
  const message = error instanceof Error ? error.message : "Unexpected server error";
  const status = message.includes("Authentication") ? 401 : message.includes("Permission") ? 403 : message.includes("Too many") ? 429 : 500;
  return fail(message, status);
}
