import "server-only";
import { prisma } from "@/lib/prisma";
import { decryptSecret, encryptSecret, maskSecret } from "@/lib/crypto";

export type ProviderName = "monnify" | "quickteller" | "esim" | "dollar-card" | "kyc" | "email" | "sms" | "push";

export async function saveProviderSettings(input: {
  provider: ProviderName;
  mode: "mock" | "sandbox" | "live";
  publicConfig?: Record<string, string>;
  secrets?: Record<string, string>;
}) {
  const encryptedSecrets = Object.fromEntries(Object.entries(input.secrets ?? {}).filter(([, value]) => value).map(([name, value]) => [name, encryptSecret(value)]));
  const maskedSecrets = Object.fromEntries(Object.entries(input.secrets ?? {}).filter(([, value]) => value).map(([name, value]) => [name, maskSecret(value)]));

  return prisma.providerCredential.upsert({
    where: { provider: input.provider },
    update: {
      mode: input.mode,
      publicConfig: input.publicConfig ?? {},
      encryptedSecrets,
      maskedSecrets,
      active: true
    },
    create: {
      provider: input.provider,
      mode: input.mode,
      publicConfig: input.publicConfig ?? {},
      encryptedSecrets,
      maskedSecrets
    }
  });
}

export async function listProviderSettings() {
  return prisma.providerCredential.findMany({
    orderBy: { provider: "asc" },
    select: {
      id: true,
      provider: true,
      mode: true,
      publicConfig: true,
      maskedSecrets: true,
      lastTestStatus: true,
      lastTestResult: true,
      lastTestedAt: true,
      active: true,
      updatedAt: true
    }
  });
}

export async function getProviderSecrets(provider: ProviderName) {
  const record = await prisma.providerCredential.findUnique({ where: { provider } });
  const encrypted = (record?.encryptedSecrets ?? {}) as Record<string, string>;
  return Object.fromEntries(Object.entries(encrypted).map(([name, value]) => [name, decryptSecret(value)]));
}

export async function testProvider(provider: ProviderName) {
  const record = await prisma.providerCredential.findUnique({ where: { provider } });
  const status = record?.mode === "live" || record?.mode === "sandbox" ? "ready-for-credentialed-test" : "mock-ready";
  const result = {
    provider,
    mode: record?.mode ?? "mock",
    status,
    checkedAt: new Date().toISOString(),
    note: "Network provider certification still requires real credentials and provider approval."
  };
  await prisma.providerCredential.upsert({
    where: { provider },
    update: { lastTestStatus: status, lastTestResult: result, lastTestedAt: new Date() },
    create: { provider, mode: "mock", lastTestStatus: status, lastTestResult: result, lastTestedAt: new Date() }
  });
  return result;
}
