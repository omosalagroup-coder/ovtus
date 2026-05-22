import "server-only";
import type { Prisma, TransactionStatus } from "@prisma/client";
import { env, mockProviders } from "@/lib/env";
import { reference } from "@/lib/security";

type TokenCache = {
  token: string;
  expiresAt: number;
};

let tokenCache: TokenCache | null = null;

export const billCatalog = [
  { category: "Airtime", provider: "MTN", products: ["48001"] },
  { category: "Data", provider: "Airtel", products: ["AIRTEL-2GB", "AIRTEL-10GB"] },
  { category: "Electricity", provider: "IKEDC", products: ["IKEDC-PREPAID", "IKEDC-POSTPAID"] },
  { category: "CableTv", provider: "DSTV", products: ["DSTV-COMPACT", "DSTV-PREMIUM"] },
  { category: "Internet", provider: "Smile", products: ["SMILE-UNLIMITED", "SMILE-FLEXI"] },
  { category: "Education", provider: "WAEC", products: ["WAEC-RESULT", "WAEC-REG"] },
  { category: "Betting", provider: "Bet9ja", products: ["BET9JA-TOPUP"] },
  { category: "Insurance", provider: "Leadway", products: ["LEADWAY-VEHICLE", "LEADWAY-TRAVEL"] }
];

export async function getBillCatalog() {
  if (mockProviders) return billCatalog;
  const payload = await quicktellerFetch("/services", { method: "GET" });
  const services = Array.isArray(payload) ? payload : payload.Services ?? payload.Categories ?? [];
  return normalizeCatalog(services);
}

export async function validateCustomer(input: { provider?: string; productCode?: string; customerId: string }) {
  if (mockProviders) {
    return {
      valid: true,
      customerName: "Mock Customer",
      provider: input.provider,
      productCode: input.productCode,
      customerId: input.customerId,
      surcharge: 50
    };
  }
  const payload = await quicktellerFetch("/Transactions/validatecustomers", {
    method: "POST",
    body: {
      customers: [
        {
          PaymentCode: input.productCode,
          CustomerId: input.customerId
        }
      ],
      TerminalId: requiredTerminalId()
    }
  });
  const customer = payload.Customers?.[0] ?? payload.customers?.[0] ?? payload;
  return {
    valid: customer.ResponseCode === "90000" || payload.ResponseCode === "90000",
    customerName: customer.FullName || customer.CustomerName || "Validated Customer",
    customerId: customer.CustomerId ?? input.customerId,
    productCode: customer.PaymentCode ?? input.productCode,
    surcharge: Number(customer.Surcharge ?? 0) / 100,
    raw: payload as Prisma.InputJsonValue
  };
}

export async function processBillPayment(input: {
  amount: number;
  provider: string;
  productCode: string;
  customerId: string;
  customerEmail?: string;
  customerMobile?: string;
  reference?: string;
}): Promise<{
  provider: string;
  providerReference: string;
  status: TransactionStatus;
  customerId?: string;
  productCode?: string;
  amount?: number;
  responseCode?: string;
  responseDescription?: string;
  raw?: Prisma.InputJsonValue;
}> {
  if (mockProviders) {
    return {
      provider: "quickteller",
      providerReference: reference("QTK"),
      status: "Successful",
      customerId: input.customerId,
      productCode: input.productCode,
      amount: input.amount
    };
  }

  const requestReference = input.reference ?? reference("QTKREQ");
  const payload = await quicktellerFetch("/Transactions", {
    method: "POST",
    body: {
      TerminalId: requiredTerminalId(),
      paymentCode: input.productCode,
      customerId: input.customerId,
      customerMobile: input.customerMobile ?? input.customerId,
      customerEmail: input.customerEmail ?? "receipts@ovtusng.com",
      amount: Math.round(input.amount * 100).toString(),
      requestReference
    }
  });

  return {
    provider: "quickteller",
    providerReference: payload.TransactionRef ?? payload.transactionRef ?? requestReference,
    status: payload.ResponseCode === "90000" || payload.ResponseCodeGrouping === "SUCCESSFUL" ? "Successful" : "Processing",
    responseCode: payload.ResponseCode,
    responseDescription: payload.ResponseDescription,
    raw: payload
  };
}

export async function queryBillPaymentStatus(requestReference: string) {
  if (mockProviders) {
    return { requestReference, status: "Successful", providerReference: reference("QTK") };
  }
  return quicktellerFetch(`/Transactions?requestRef=${encodeURIComponent(requestReference)}`, { method: "GET" });
}

async function quicktellerFetch(path: string, options: { method: "GET" | "POST"; body?: unknown }) {
  const token = await getQuicktellerToken();
  const response = await fetch(`${env.QUICKTELLER_BASE_URL}${path}`, {
    method: options.method,
    headers: {
      Authorization: `Bearer ${token}`,
      Authentication: `Bearer ${token}`,
      "Content-Type": "application/json",
      TerminalID: requiredTerminalId(),
      terminalId: requiredTerminalId()
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(`Quickteller request failed: ${payload.ResponseDescription ?? response.statusText}`);
  }
  return payload;
}

async function getQuicktellerToken() {
  if (!env.QUICKTELLER_CLIENT_ID || !env.QUICKTELLER_SECRET) {
    throw new Error("Quickteller credentials are missing");
  }
  if (tokenCache && tokenCache.expiresAt > Date.now() + 60_000) {
    return tokenCache.token;
  }
  const basic = Buffer.from(`${env.QUICKTELLER_CLIENT_ID}:${env.QUICKTELLER_SECRET}`).toString("base64");
  const response = await fetch(`${env.QUICKTELLER_PASSPORT_URL}?grant_type=client_credentials`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: "grant_type=client_credentials"
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.access_token) {
    throw new Error("Unable to generate Quickteller access token");
  }
  tokenCache = {
    token: payload.access_token,
    expiresAt: Date.now() + Number(payload.expires_in ?? 3600) * 1000
  };
  return tokenCache.token;
}

function requiredTerminalId() {
  if (!env.QUICKTELLER_TERMINAL_ID) {
    throw new Error("Quickteller terminal ID is missing");
  }
  return env.QUICKTELLER_TERMINAL_ID;
}

function normalizeCatalog(services: any[]) {
  return services.flatMap((service) => {
    const category = normalizeCategory(service.CategoryName ?? service.Name ?? service.category ?? "Bills");
    const billers = service.Billers ?? service.billers ?? [service];
    return billers.map((biller: any) => ({
      category,
      provider: biller.Name ?? biller.BillerName ?? biller.provider ?? service.Name,
      products: (biller.PaymentItems ?? biller.Products ?? biller.products ?? []).map((item: any) => item.PaymentCode ?? item.paymentCode ?? item.Name ?? item)
    }));
  }).filter((item) => item.provider && item.products.length);
}

function normalizeCategory(value: string) {
  const lower = value.toLowerCase();
  if (lower.includes("airtime")) return "Airtime";
  if (lower.includes("data")) return "Data";
  if (lower.includes("electric")) return "Electricity";
  if (lower.includes("cable") || lower.includes("tv")) return "CableTv";
  if (lower.includes("internet")) return "Internet";
  if (lower.includes("education")) return "Education";
  if (lower.includes("bet")) return "Betting";
  if (lower.includes("insurance")) return "Insurance";
  return "Internet";
}
