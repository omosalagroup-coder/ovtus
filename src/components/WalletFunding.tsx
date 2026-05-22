"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Banknote, CheckCircle2, Copy, Loader2, WalletCards } from "lucide-react";
import { Brand } from "@/components/Brand";
import { api } from "@/lib/client-api";

type FundingResponse = {
  paymentReference: string;
  checkoutUrl?: string;
  virtualAccount?: {
    bankName: string;
    accountNumber: string;
    accountName: string;
  };
};

export function WalletFunding() {
  const [amount, setAmount] = useState("10000");
  const [status, setStatus] = useState("");
  const [funding, setFunding] = useState<FundingResponse | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setStatus("");
    setFunding(null);
    const userId = localStorage.getItem("ovtus_user_id") ?? "demo";
    try {
      const result = await api<FundingResponse>("/api/wallet/fund", {
        method: "POST",
        body: JSON.stringify({
          userId,
          email: "demo@ovtus.test",
          name: "Ovtus Customer",
          amount: Number(amount)
        })
      });
      setFunding(result);
      setStatus("Funding channel created.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to start wallet funding.");
    } finally {
      setLoading(false);
    }
  }

  async function copy(value?: string) {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setStatus("Copied.");
  }

  return (
    <main className="min-h-screen bg-[#eef5f1] p-4 text-ink">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-center justify-between rounded-[8px] bg-white p-4 ring-1 ring-ink/6">
          <Brand />
          <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-black text-white">
            <ArrowLeft size={16} /> Dashboard
          </Link>
        </header>

        <section className="mt-5 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[8px] bg-ink p-6 text-white">
            <WalletCards className="text-lime" size={38} />
            <h1 className="mt-8 text-4xl font-black">Fund your Ovtus wallet</h1>
            <p className="mt-4 leading-7 text-white/62">
              Generate a Monnify funding channel, pay into the virtual account or checkout link, then let webhooks credit the wallet after verified payment.
            </p>
            <div className="mt-8 grid gap-3">
              {["Virtual account generation", "Payment reference tracking", "Webhook signature verification", "Duplicate credit prevention"].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-[8px] bg-white/7 p-4 ring-1 ring-white/10">
                  <CheckCircle2 className="text-lime" size={18} />
                  <span className="font-bold">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[8px] bg-white p-6 ring-1 ring-ink/6">
            <h2 className="text-2xl font-black">Funding details</h2>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <label className="block">
                <span className="text-sm font-black text-ink/60">Amount</span>
                <input value={amount} onChange={(event) => setAmount(event.target.value)} type="number" min="100" className="mt-2 w-full rounded-[8px] border border-ink/10 px-4 py-3 text-lg font-black" />
              </label>
              <button disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 font-black text-white disabled:opacity-60">
                {loading ? <Loader2 className="animate-spin" size={18} /> : <Banknote size={18} />}
                {loading ? "Creating channel..." : "Generate funding account"}
              </button>
            </form>

            {status && <p className="mt-5 rounded-[8px] bg-[#eef5f1] p-3 text-sm font-black text-ink/70">{status}</p>}

            {funding && (
              <div className="mt-6 rounded-[8px] bg-[#f6faf8] p-5 ring-1 ring-ink/6">
                <p className="text-sm font-black uppercase tracking-[0.18em] text-reef">Monnify response</p>
                <div className="mt-4 space-y-3">
                  <Row label="Reference" value={funding.paymentReference} onCopy={() => copy(funding.paymentReference)} />
                  <Row label="Bank" value={funding.virtualAccount?.bankName ?? "Checkout"} />
                  <Row label="Account number" value={funding.virtualAccount?.accountNumber ?? funding.checkoutUrl ?? ""} onCopy={() => copy(funding.virtualAccount?.accountNumber ?? funding.checkoutUrl)} />
                  <Row label="Account name" value={funding.virtualAccount?.accountName ?? "Ovtus Wallet"} />
                </div>
                {funding.checkoutUrl && (
                  <Link href={funding.checkoutUrl} className="mt-5 inline-flex rounded-full bg-lime px-5 py-3 text-sm font-black text-ink">
                    Open checkout
                  </Link>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function Row({ label, value, onCopy }: { label: string; value: string; onCopy?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-[8px] bg-white p-4">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.14em] text-ink/40">{label}</p>
        <p className="mt-1 break-all font-black">{value || "Not available"}</p>
      </div>
      {onCopy && (
        <button onClick={onCopy} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-white" type="button">
          <Copy size={16} />
        </button>
      )}
    </div>
  );
}
