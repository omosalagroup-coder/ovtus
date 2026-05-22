"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Loader2, ReceiptText, ShieldCheck } from "lucide-react";
import { services } from "@/lib/data";
import { api } from "@/lib/client-api";

type BillCatalogItem = {
  category: string;
  provider: string;
  products: string[];
};

const fallbackCatalog: BillCatalogItem[] = [
  { category: "Airtime", provider: "MTN", products: ["MTN VTU", "MTN SME Data"] },
  { category: "Data", provider: "Airtel", products: ["Airtel 2GB", "Airtel 10GB"] },
  { category: "Electricity", provider: "IKEDC", products: ["Prepaid", "Postpaid"] },
  { category: "CableTv", provider: "DSTV", products: ["Compact", "Premium"] }
];

const esimPlans = [
  { code: "NG-3GB-7D", name: "Nigeria 3GB", country: "Nigeria", amount: 6800, temporary: false },
  { code: "TRAVEL-TEMP-1GB", name: "Temporary Global 1GB", country: "Global", amount: 2900, temporary: true }
];

export function PaymentFlow() {
  const [catalog, setCatalog] = useState<BillCatalogItem[]>(fallbackCatalog);
  const [service, setService] = useState("Airtime");
  const [provider, setProvider] = useState("MTN");
  const [product, setProduct] = useState("MTN VTU");
  const [amount, setAmount] = useState("1500");
  const [customerId, setCustomerId] = useState("08031234567");
  const [email, setEmail] = useState("traveller@ovtus.test");
  const [esimPlan, setEsimPlan] = useState("NG-3GB-7D");
  const [pin, setPin] = useState("");
  const [customer, setCustomer] = useState<any>(null);
  const [status, setStatus] = useState("");
  const [receipt, setReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const isEsim = service.includes("eSIM");
  const apiCategory = categoryForApi(service);
  const providers = useMemo(() => catalog.filter((item) => item.category === apiCategory), [catalog, apiCategory]);
  const selectedProvider = providers.find((item) => item.provider === provider) ?? providers[0];
  const products = selectedProvider?.products ?? [];
  const selectedEsimPlan = esimPlans.find((plan) => plan.code === esimPlan) ?? esimPlans[0];
  const charges = Math.max(50, Math.round(Number(amount || selectedEsimPlan.amount) * 0.01));
  const total = (isEsim ? selectedEsimPlan.amount : Number(amount || 0)) + charges;

  useEffect(() => {
    api<BillCatalogItem[]>("/api/bills/catalog").then(setCatalog).catch(() => setCatalog(fallbackCatalog));
  }, []);

  useEffect(() => {
    if (isEsim) return;
    const nextProvider = providers[0];
    if (nextProvider && !providers.some((item) => item.provider === provider)) {
      setProvider(nextProvider.provider);
      setProduct(nextProvider.products[0]);
    }
  }, [isEsim, provider, providers]);

  async function validate() {
    setLoading(true);
    setStatus("Validating customer...");
    try {
      const result = await api<any>("/api/bills/validate", {
        method: "POST",
        body: JSON.stringify({ provider, productCode: product, customerId })
      });
      setCustomer(result);
      setStatus(`Validated: ${result.customerName ?? "Customer found"}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Validation failed");
    } finally {
      setLoading(false);
    }
  }

  async function submitPayment() {
    setLoading(true);
    setStatus("Processing payment...");
    const userId = localStorage.getItem("ovtus_user_id") ?? "";
    try {
      const payload = isEsim
        ? await api<any>("/api/esim/purchase", {
          method: "POST",
          body: JSON.stringify({ userId, planCode: selectedEsimPlan.code, email, amount: selectedEsimPlan.amount, transactionPin: pin, idempotencyKey: crypto.randomUUID() })
        })
        : await api<any>("/api/bills/pay", {
          method: "POST",
          body: JSON.stringify({ userId, category: apiCategory, provider, productCode: product, customerId, amount: Number(amount), transactionPin: pin, idempotencyKey: crypto.randomUUID() })
        });
      setReceipt(payload);
      setStatus("Payment complete.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Payment failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#eef5f1] p-4 text-ink">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-[8px] bg-ink p-6 text-white">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-lime">Ovtus Pay</p>
          <h1 className="mt-3 text-4xl font-black">{isEsim ? "eSIM purchase" : "Bill payment"}</h1>
          <p className="mt-3 max-w-2xl leading-7 text-white/62">Choose a category, provider, product, validate the customer, confirm charges, enter PIN, and receive a saved receipt.</p>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[290px_1fr_340px]">
          <aside className="rounded-[8px] bg-white p-4 ring-1 ring-ink/6">
            <h2 className="font-black">Categories</h2>
            <div className="mt-4 space-y-2">
              {services.map(({ name, icon: Icon }) => (
                <button key={name} onClick={() => { setService(name); setReceipt(null); setCustomer(null); }} className={`flex w-full items-center gap-3 rounded-[8px] px-3 py-3 text-left font-bold ${service === name ? "bg-lime" : "bg-[#f6faf8]"}`}>
                  <Icon size={18} /> {name}
                </button>
              ))}
            </div>
          </aside>

          <section className="rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
            <h2 className="text-2xl font-black">{service}</h2>
            <div className="mt-5 grid gap-4">
              {isEsim ? (
                <>
                  <label className="block">
                    <span className="text-sm font-black text-ink/55">Plan</span>
                    <select value={esimPlan} onChange={(event) => setEsimPlan(event.target.value)} className="mt-2 w-full rounded-[8px] border border-ink/10 bg-white px-4 py-3">
                      {esimPlans.filter((plan) => service === "Temporary eSIM" ? plan.temporary : !plan.temporary).map((plan) => (
                        <option key={plan.code} value={plan.code}>{plan.name} - {plan.country} - NGN {plan.amount.toLocaleString()}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-sm font-black text-ink/55">Delivery email</span>
                    <input value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-[8px] border border-ink/10 px-4 py-3" />
                  </label>
                </>
              ) : (
                <>
                  <label className="block">
                    <span className="text-sm font-black text-ink/55">Provider</span>
                    <select value={provider} onChange={(event) => { setProvider(event.target.value); setCustomer(null); }} className="mt-2 w-full rounded-[8px] border border-ink/10 bg-white px-4 py-3">
                      {providers.map((item) => <option key={item.provider}>{item.provider}</option>)}
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-sm font-black text-ink/55">Product</span>
                    <select value={product} onChange={(event) => setProduct(event.target.value)} className="mt-2 w-full rounded-[8px] border border-ink/10 bg-white px-4 py-3">
                      {products.map((item) => <option key={item}>{item}</option>)}
                    </select>
                  </label>
                  <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                    <label className="block">
                      <span className="text-sm font-black text-ink/55">Customer phone, meter, smartcard, or account</span>
                      <input value={customerId} onChange={(event) => { setCustomerId(event.target.value); setCustomer(null); }} className="mt-2 w-full rounded-[8px] border border-ink/10 px-4 py-3" />
                    </label>
                    <button onClick={validate} disabled={loading} className="self-end rounded-full bg-lime px-5 py-3 font-black text-ink disabled:opacity-60" type="button">
                      {loading ? "Checking..." : "Validate"}
                    </button>
                  </div>
                  {customer && (
                    <div className="rounded-[8px] bg-[#f6faf8] p-4 ring-1 ring-ink/6">
                      <p className="font-black text-reef">Customer validated</p>
                      <p className="mt-1 text-sm text-ink/60">{customer.customerName} - {customer.customerId}</p>
                    </div>
                  )}
                  <label className="block">
                    <span className="text-sm font-black text-ink/55">Amount</span>
                    <input value={amount} onChange={(event) => setAmount(event.target.value)} type="number" min="50" className="mt-2 w-full rounded-[8px] border border-ink/10 px-4 py-3" />
                  </label>
                </>
              )}

              <label className="block">
                <span className="text-sm font-black text-ink/55">Transaction PIN</span>
                <input value={pin} onChange={(event) => setPin(event.target.value)} type="password" maxLength={6} className="mt-2 w-full rounded-[8px] border border-ink/10 px-4 py-3" placeholder="Enter PIN" />
              </label>

              <button onClick={submitPayment} disabled={loading || (!isEsim && !customer)} className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 font-black text-white disabled:opacity-50" type="button">
                {loading ? <Loader2 className="animate-spin" size={18} /> : <ShieldCheck size={18} />}
                Pay now
              </button>
              {status && <p className="rounded-[8px] bg-[#eef5f1] p-3 text-sm font-black text-ink/70">{status}</p>}
            </div>
          </section>

          <aside className="space-y-5">
            <div className="rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
              <h2 className="text-xl font-black">Summary</h2>
              <SummaryRow label="Service" value={service} />
              <SummaryRow label={isEsim ? "Plan" : "Provider"} value={isEsim ? selectedEsimPlan.name : provider} />
              <SummaryRow label={isEsim ? "Country" : "Product"} value={isEsim ? selectedEsimPlan.country : product} />
              <SummaryRow label="Amount" value={`NGN ${(isEsim ? selectedEsimPlan.amount : Number(amount || 0)).toLocaleString()}`} />
              <SummaryRow label="Charge" value={`NGN ${charges.toLocaleString()}`} />
              <div className="mt-4 rounded-[8px] bg-ink p-4 text-white">
                <p className="text-sm text-white/55">Total debit</p>
                <p className="mt-1 text-2xl font-black">NGN {total.toLocaleString()}</p>
              </div>
            </div>

            {receipt && (
              <div className="rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
                <ReceiptText className="text-reef" />
                <h2 className="mt-4 text-xl font-black">Receipt</h2>
                <p className="mt-2 flex items-center gap-2 font-black text-reef"><CheckCircle2 size={18} /> Successful</p>
                <p className="mt-3 break-all text-sm text-ink/55">{receipt.internalReference ?? receipt.id}</p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-4 flex items-center justify-between gap-3 border-b border-ink/8 pb-3">
      <span className="text-sm font-bold text-ink/45">{label}</span>
      <span className="text-right font-black">{value}</span>
    </div>
  );
}

function categoryForApi(service: string) {
  if (service === "Cable TV") return "CableTv";
  if (["Airtime", "Data", "Electricity", "Internet", "Education", "Betting", "Insurance"].includes(service)) return service;
  return "Airtime";
}
