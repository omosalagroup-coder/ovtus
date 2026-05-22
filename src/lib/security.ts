import "server-only";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { env } from "@/lib/env";

const secret = new TextEncoder().encode(env.JWT_SECRET);

export function reference(prefix: string) {
  return `${prefix}-${crypto.randomBytes(8).toString("hex").toUpperCase()}`;
}

export async function hashSecret(value: string) {
  return bcrypt.hash(value, 12);
}

export async function verifySecret(value: string, hash: string) {
  return bcrypt.compare(value, hash);
}

export async function signSession(payload: { userId: string; role: string }) {
  return new SignJWT(payload).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(secret);
}

export async function verifySession(token: string) {
  const { payload } = await jwtVerify(token, secret);
  return payload as { userId: string; role: string };
}

export function verifyMonnifySignature(rawBody: string, signature: string | null) {
  if (!env.MONNIFY_SECRET_KEY || env.MOCK_PROVIDERS === "true") return true;
  const digest = crypto.createHmac("sha512", env.MONNIFY_SECRET_KEY).update(rawBody).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature ?? ""));
}
