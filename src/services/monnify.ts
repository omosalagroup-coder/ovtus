import "server-only";
import { env, mockProviders } from "@/lib/env";
import { reference } from "@/lib/security";

export type FundingRequest = {
  userId: string;
  email: string;
  name: string;
  amount: number;
};

export async function initializeWalletFunding(input: FundingRequest) {
  if (mockProviders) {
    return {
      provider: "monnify",
      paymentReference: reference("MON"),
      checkoutUrl: `${env.APP_URL}/dashboard?funding=mock`,
      virtualAccount: {
        bankName: "Ovtus Mock Bank",
        accountNumber: "9930048102",
        accountName: input.name
      }
    };
  }

  const credentials = Buffer.from(`${env.MONNIFY_API_KEY}:${env.MONNIFY_SECRET_KEY}`).toString("base64");
  const response = await fetch("https://api.monnify.com/api/v1/merchant/transactions/init-transaction", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      amount: input.amount,
      customerName: input.name,
      customerEmail: input.email,
      paymentReference: reference("MON"),
      paymentDescription: "Ovtus wallet funding",
      currencyCode: "NGN",
      contractCode: env.MONNIFY_CONTRACT_CODE,
      redirectUrl: `${env.APP_URL}/dashboard`
    })
  });
  if (!response.ok) throw new Error("Monnify funding initialization failed");
  return response.json();
}
