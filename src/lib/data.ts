import {
  BadgeCheck,
  Banknote,
  BookOpen,
  Cable,
  CreditCard,
  ChartNoAxesCombined,
  CircleDollarSign,
  GraduationCap,
  Landmark,
  Lightbulb,
  PiggyBank,
  Plane,
  RadioTower,
  ReceiptText,
  ShieldCheck,
  Smartphone,
  Tv,
  Wifi
} from "lucide-react";

export const services = [
  { name: "Airtime", icon: Smartphone, color: "bg-mint/15 text-reef" },
  { name: "Data", icon: RadioTower, color: "bg-cobalt/10 text-cobalt" },
  { name: "Electricity", icon: Lightbulb, color: "bg-lime/30 text-ink" },
  { name: "Cable TV", icon: Tv, color: "bg-clay/12 text-clay" },
  { name: "Internet", icon: Wifi, color: "bg-reef/10 text-reef" },
  { name: "Betting", icon: CircleDollarSign, color: "bg-ink/10 text-ink" },
  { name: "Insurance", icon: ShieldCheck, color: "bg-mint/15 text-reef" },
  { name: "Education", icon: GraduationCap, color: "bg-cobalt/10 text-cobalt" },
  { name: "eSIM", icon: Plane, color: "bg-lime/30 text-ink" },
  { name: "Temporary eSIM", icon: Wifi, color: "bg-clay/12 text-clay" },
  { name: "Dollar Card", icon: CreditCard, color: "bg-ink/10 text-ink" }
];

export const transactions = [
  { title: "IKEDC Electricity", ref: "OVT-92410", amount: "-₦18,400", status: "Successful", date: "Today, 10:42" },
  { title: "Wallet funding", ref: "MON-88102", amount: "+₦75,000", status: "Successful", date: "Today, 09:18" },
  { title: "MTN Data bundle", ref: "QTK-44820", amount: "-₦6,500", status: "Processing", date: "Yesterday" },
  { title: "Kenya eSIM 5GB", ref: "ESM-10082", amount: "-₦12,900", status: "Successful", date: "May 18" }
];

export const adminModules = [
  "Dashboard analytics",
  "Users management",
  "Transactions management",
  "Wallet monitoring",
  "Failed transaction handling",
  "Bill provider monitoring",
  "eSIM provider management",
  "Profit tracking",
  "Commission tracking",
  "Refund management",
  "Notifications management",
  "Support tickets",
  "Manual transaction retry",
  "Manual wallet adjustment",
  "Fraud monitoring",
  "Dollar card management",
  "KYC/BVN/NIN monitoring",
  "Bank transfer monitoring"
];

export const walletActions = [
  { title: "Send", detail: "Wallet-to-wallet transfers", icon: Banknote },
  { title: "Receive", detail: "Virtual account and payment link", icon: ReceiptText },
  { title: "Save", detail: "Savings balance, plans, and history", icon: PiggyBank },
  { title: "Borrow", detail: "Loan offers and repayment timeline", icon: Landmark },
  { title: "Invest", detail: "Stocks, ROI estimates, and portfolio", icon: ChartNoAxesCombined },
  { title: "Fund", detail: "Monnify virtual accounts and transfers", icon: Banknote }
];

export const trustStats = [
  { label: "Mock uptime", value: "99.98%", icon: BadgeCheck },
  { label: "Avg. bill time", value: "12s", icon: ReceiptText },
  { label: "Protected volume", value: "₦2.4B", icon: CircleDollarSign },
  { label: "Security checks", value: "24/7", icon: ShieldCheck }
];

export const faq = [
  ["Can Ovtus run before provider approval?", "Yes. Mock provider mode is enabled by default for testing payments, webhooks, and eSIM delivery."],
  ["How are wallet debits protected?", "Wallet operations are designed for database transactions, idempotency keys, row updates, provider references, and audit logs."],
  ["Which services are covered?", "Airtime, data, electricity, cable TV, internet, education, betting, insurance, eSIM, temporary eSIM, send money, receive money, and Dollar Card."],
  ["Can admins retry failed transactions?", "Yes. The admin structure includes failed transaction handling, manual retry, refunds, wallet adjustment, and fraud monitoring."]
];
