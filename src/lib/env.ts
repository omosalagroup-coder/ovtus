import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().optional(),
  JWT_SECRET: z.string().default("dev-only-change-me"),
  EMAIL_SERVER: z.string().optional(),
  EMAIL_FROM: z.string().default("Ovtus <receipts@ovtus.com>"),
  SMS_PROVIDER_API_KEY: z.string().optional(),
  PUSH_PROVIDER_API_KEY: z.string().optional(),
  APP_URL: z.string().default("http://localhost:3000"),
  MOCK_PROVIDERS: z.string().default("true"),
  MONNIFY_API_KEY: z.string().optional(),
  MONNIFY_SECRET_KEY: z.string().optional(),
  MONNIFY_CONTRACT_CODE: z.string().optional(),
  MONNIFY_TRANSFER_SECRET: z.string().optional(),
  MONNIFY_TRANSFER_BASE_URL: z.string().default("https://sandbox.monnify.com"),
  QUICKTELLER_CLIENT_ID: z.string().optional(),
  QUICKTELLER_SECRET: z.string().optional(),
  QUICKTELLER_TERMINAL_ID: z.string().optional(),
  QUICKTELLER_BASE_URL: z.string().default("https://qa.interswitchng.com/quicktellerservice/api/v5"),
  QUICKTELLER_PASSPORT_URL: z.string().default("https://passport-sandbox.interswitchng.com/passport/oauth/token"),
  QUICKTELLER_WEBHOOK_SECRET: z.string().optional(),
  ESIM_PROVIDER_API_KEY: z.string().optional(),
  DOLLAR_CARD_PROVIDER_API_KEY: z.string().optional(),
  KYC_PROVIDER_API_KEY: z.string().optional()
});

export const env = envSchema.parse(process.env);
export const mockProviders = env.MOCK_PROVIDERS !== "false";
