import "server-only";
import QRCode from "qrcode";
import { mockProviders } from "@/lib/env";
import { reference } from "@/lib/security";

export const esimPlans = [
  { code: "NG-3GB-7D", name: "Nigeria 3GB", country: "Nigeria", region: "West Africa", days: 7, amount: 6800, temporary: false },
  { code: "UK-5GB-15D", name: "United Kingdom 5GB", country: "United Kingdom", region: "Europe", days: 15, amount: 12900, temporary: false },
  { code: "TRAVEL-TEMP-1GB", name: "Temporary Global 1GB", country: "Global", region: "Temporary", days: 1, amount: 2900, temporary: true },
  { code: "AE-TEMP-2GB", name: "Dubai Temporary 2GB", country: "United Arab Emirates", region: "Middle East", days: 3, amount: 6200, temporary: true }
];

export async function purchaseEsim(input: { planCode: string; email: string }) {
  const plan = esimPlans.find((item) => item.code === input.planCode);
  if (!plan) throw new Error("eSIM plan not found");
  if (!mockProviders) {
    throw new Error("Configure a concrete eSIM provider endpoint before disabling mock mode");
  }
  const activationCode = reference("LPA");
  const qrCodeDataUrl = await QRCode.toDataURL(`LPA:1$ovtus.example$${activationCode}`);
  return { ...plan, providerReference: reference("ESM"), activationCode, qrCodeDataUrl };
}
