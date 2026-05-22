import "server-only";
import crypto from "crypto";
import { env } from "@/lib/env";

const algorithm = "aes-256-gcm";

function key() {
  return crypto.createHash("sha256").update(env.JWT_SECRET).digest();
}

export function encryptSecret(value: string) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(algorithm, key(), iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptSecret(payload: string) {
  const [ivHex, tagHex, encryptedHex] = payload.split(":");
  const decipher = crypto.createDecipheriv(algorithm, key(), Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  return Buffer.concat([decipher.update(Buffer.from(encryptedHex, "hex")), decipher.final()]).toString("utf8");
}

export function maskSecret(value: string) {
  if (!value) return "";
  if (value.length <= 6) return "****";
  return `${value.slice(0, 4)}****${value.slice(-4)}`;
}
