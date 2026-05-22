# Ovtus

Ovtus is a modern Nigerian fintech bill-payment platform built with Next.js, TypeScript, Tailwind CSS, Framer Motion, Prisma, and PostgreSQL.

It includes a public website, authentication screens, user dashboard, bottom mobile navigation, bill-payment flow, eSIM purchase flow, wallet service layer, Monnify webhook endpoint, Quickteller/Interswitch bill service adapter, mock provider mode, admin command center, Docker support, and deployment notes.

## Features

- Wallet funding through Monnify-ready service layer
- Virtual account and payment collection placeholders
- Quickteller/Interswitch-ready bill catalog and payment adapter
- Airtime, data, electricity, cable TV, internet, education, betting, and insurance categories
- eSIM and temporary eSIM plans with QR code delivery
- Dollar Card service where users can buy a virtual ATM card, pay a creation fee, fund, freeze, and view card history in mock/provider-ready flows
- Send money to Ovtus wallets and bank-transfer-ready endpoint
- Receive money through virtual account and payment link surfaces
- Transaction history, statuses, charges, commission, provider response logging
- Dashboard with wallet balance, quick services, notifications, referrals, and verification status
- Bottom navigation tabs: Home, Send, Pay, Card, More
- More menu: Hire Purchase, Security, Settings, Support, Logout
- Save, Borrow, and Invest dashboard actions
- Admin modules for users, transactions, wallet monitoring, failed retries, refunds, providers, profit, commission, support, and fraud monitoring
- Prisma schema for users, wallets, transactions, bill payments, eSIM orders, savings, loans, investments, notifications, referrals, admins, audit logs, API logs, and provider responses
- Mock provider mode for local testing

## Quick Start

```bash
cd ovtus
npm install
copy .env.example .env
npm run db:generate
npm run dev
```

Open `http://localhost:3000`.

For a local database:

```bash
docker compose up db
npm run db:push
npm run db:seed
npm run dev
```

Demo login after seeding:

- User: `demo@ovtus.test`
- Admin: `admin@ovtus.test`
- Password: `Password123!`
- Transaction PIN: `1234`

## Environment Variables

```env
MONNIFY_API_KEY=
MONNIFY_SECRET_KEY=
MONNIFY_CONTRACT_CODE=
MONNIFY_TRANSFER_SECRET=
MONNIFY_TRANSFER_BASE_URL=
QUICKTELLER_CLIENT_ID=
QUICKTELLER_SECRET=
DATABASE_URL=
JWT_SECRET=
EMAIL_SERVER=
EMAIL_FROM=
SMS_PROVIDER_API_KEY=
PUSH_PROVIDER_API_KEY=
ESIM_PROVIDER_API_KEY=
DOLLAR_CARD_PROVIDER_API_KEY=
KYC_PROVIDER_API_KEY=
MOCK_PROVIDERS=true
APP_URL=http://localhost:3000
```

Keep `MOCK_PROVIDERS=true` until real provider credentials, callback URLs, and settlement processes are approved.

## Important Routes

- `/` public landing page
- `/auth/register`
- `/auth/login`
- `/auth/forgot-password`
- `/auth/verify-email`
- `/auth/transaction-pin`
- `/auth/reset-password`
- `/dashboard`
- `/send`
- `/receive`
- `/pay`
- `/cards`
- `/esim`
- `/admin`
- `/admin/providers`
- `/admin/management`

## API Routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `POST /api/auth/verify-email`
- `POST /api/auth/transaction-pin`
- `POST /api/wallet/fund`
- `POST /api/wallet/transfer`
- `POST /api/wallet/resolve`
- `POST /api/wallet/bank-transfer`
- `POST /api/cards/create`
- `POST /api/cards/fund`
- `POST /api/cards/freeze`
- `POST /api/cards/history`
- `POST /api/admin/cards/freeze`
- `GET /api/bills/catalog`
- `POST /api/bills/pay`
- `GET /api/esim/plans`
- `GET /api/esim/countries`
- `POST /api/esim/purchase`
- `POST /api/webhooks/monnify`
- `GET /api/admin/summary`
- `POST /api/admin/transactions/retry`
- `POST /api/admin/wallets/adjust`
- `POST /api/admin/refunds`
- `POST /api/support/tickets`
- `POST /api/notifications/send`
- `GET /api/admin/provider-health`
- `GET /api/admin/providers`
- `POST /api/admin/providers`
- `POST /api/admin/providers/test`
- `GET /api/admin/management`
- `POST /api/jobs/run`
- `POST /api/kyc/start`

## Testing

Start the app, then run:

```bash
npm run test:smoke
```

The smoke test checks bill catalog, eSIM plans, and admin summary endpoints.

## Transaction Flow

1. User selects service category.
2. User selects provider and payment item.
3. User enters customer details.
4. Customer validation runs when supported.
5. User confirms charges and enters transaction PIN.
6. Wallet is debited inside a database transaction with idempotency protection.
7. Provider adapter processes payment.
8. Ovtus saves transaction, bill/eSIM record, and provider response.
9. Receipt is shown and emailed.

## Security Notes

The scaffold includes password hashing, transaction PIN hashing and verification, JWT session signing, HTTP-only cookies, CSRF-aware mutating requests, simple in-memory rate limiting for auth flows, input validation, Monnify signature verification, idempotency keys, database transaction boundaries, audit logs, admin action endpoints, notification adapters, Dollar Card mock operations, KYC-start auditing, and role fields.

Before production, add:

- Redis-backed distributed rate limiting
- Real KYC and suspicious activity rules
- Provider IP allowlisting where supported
- Dedicated queue for retries and reversals
- End-to-end provider certification tests

## Deployment

### Vercel

Set all environment variables in Vercel, use a hosted PostgreSQL database, and run:

```bash
npm run build
```

### Railway or Render

Create a PostgreSQL service, set `DATABASE_URL`, then deploy this folder as a Node app with:

```bash
npm install
npm run build
npm start
```

### DigitalOcean

Use App Platform with managed PostgreSQL, or deploy with Docker:

```bash
docker compose up --build
```

## Provider Integration Notes

The provider adapters live in:

- `src/services/monnify.ts`
- `src/services/quickteller.ts`
- `src/services/esim.ts`

Each adapter returns mock responses by default. Turn off mock mode only after adding real provider endpoints, credentials, webhook URLs, settlement handling, and provider-specific certification requirements.
