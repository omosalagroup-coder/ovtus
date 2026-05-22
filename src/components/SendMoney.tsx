"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Send } from "lucide-react";
import { Brand } from "@/components/Brand";
import { api } from "@/lib/client-api";

export function SendMoney() {
  const [query, setQuery] = useState("demo@ovtus.test");
  const [recipient, setRecipient] = useState<any>(null);
  const [mode, setMode] = useState<"wallet" | "bank">("wallet");
  const [amount, setAmount] = useState("2500");
  const [pin, setPin] = useState("");
  const [bank, setBank] = useState({ bankCode: "058", accountNumber: "0123456789", accountName: "Demo Bank Recipient" });
  const [status, setStatus] = useState("");
  const [receipt, setReceipt] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  async function resolveRecipient() {
    setLoading(true);
    setStatus("Finding recipient...");
    try {
      const found = await api<any>("/api/wallet/resolve", { method: "POST", body: JSON.stringify({ query }) });
      setRecipient(found);
      setStatus(`Recipient found: ${found.name}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Recipient not found");
    } finally {
      setLoading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (mode === "wallet" && !recipient) return setStatus("Resolve recipient first.");
    setLoading(true);
    setStatus("Sending money...");
    try {
      const userId = localStorage.getItem("ovtus_user_id") ?? "";
      const transaction = await api<any>(mode === "wallet" ? "/api/wallet/transfer" : "/api/wallet/bank-transfer", {
        method: "POST",
        body: JSON.stringify(mode === "wallet"
          ? { userId, recipientUserId: recipient.id, amount: Number(amount), transactionPin: pin, idempotencyKey: crypto.randomUUID() }
          : { userId, ...bank, amount: Number(amount), transactionPin: pin, idempotencyKey: crypto.randomUUID() })
      });
      setReceipt(transaction);
      setStatus("Transfer successful.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Transfer failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#eef5f1] p-4 text-ink">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between rounded-[8px] bg-white p-4 ring-1 ring-ink/6">
          <Brand />
          <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-black text-white"><ArrowLeft size={16} /> Dashboard</Link>
        </header>
        <section className="mt-5 grid gap-5 lg:grid-cols-[1fr_330px]">
          <form onSubmit={submit} className="rounded-[8px] bg-white p-6 ring-1 ring-ink/6">
            <h1 className="text-3xl font-black">Send money</h1>
            <p className="mt-2 text-ink/60">Transfer from one Ovtus wallet to another with PIN confirmation and ledger receipts.</p>
            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-2 rounded-full bg-[#f6faf8] p-1">
                <button type="button" onClick={() => setMode("wallet")} className={`rounded-full px-4 py-3 font-black ${mode === "wallet" ? "bg-ink text-white" : "text-ink/60"}`}>Ovtus wallet</button>
                <button type="button" onClick={() => setMode("bank")} className={`rounded-full px-4 py-3 font-black ${mode === "bank" ? "bg-ink text-white" : "text-ink/60"}`}>Bank account</button>
              </div>
              {mode === "wallet" ? (
                <>
                  <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                    <input value={query} onChange={(event) => setQuery(event.target.value)} className="rounded-[8px] border border-ink/10 px-4 py-3" placeholder="Recipient email, phone, or Ovtus code" />
                    <button onClick={resolveRecipient} disabled={loading} type="button" className="rounded-full bg-lime px-5 py-3 font-black text-ink">Find</button>
                  </div>
                  {recipient && <div className="rounded-[8px] bg-[#f6faf8] p-4 font-bold text-reef"><CheckCircle2 className="mr-2 inline" size={18} />{recipient.name} - {recipient.email}</div>}
                </>
              ) : (
                <div className="grid gap-3">
                  <input value={bank.bankCode} onChange={(event) => setBank({ ...bank, bankCode: event.target.value })} className="rounded-[8px] border border-ink/10 px-4 py-3" placeholder="Bank code" />
                  <input value={bank.accountNumber} onChange={(event) => setBank({ ...bank, accountNumber: event.target.value })} className="rounded-[8px] border border-ink/10 px-4 py-3" placeholder="Account number" />
                  <input value={bank.accountName} onChange={(event) => setBank({ ...bank, accountName: event.target.value })} className="rounded-[8px] border border-ink/10 px-4 py-3" placeholder="Account name" />
                </div>
              )}
              <input value={amount} onChange={(event) => setAmount(event.target.value)} type="number" min="50" className="w-full rounded-[8px] border border-ink/10 px-4 py-3" placeholder="Amount" />
              <input value={pin} onChange={(event) => setPin(event.target.value)} type="password" maxLength={6} className="w-full rounded-[8px] border border-ink/10 px-4 py-3" placeholder="Transaction PIN" />
              <button disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 font-black text-white disabled:opacity-60">
                {loading ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />} Send now
              </button>
            </div>
            {status && <p className="mt-5 rounded-[8px] bg-[#eef5f1] p-3 text-sm font-black text-ink/70">{status}</p>}
          </form>
          <aside className="rounded-[8px] bg-ink p-6 text-white">
            <h2 className="text-xl font-black">Transfer receipt</h2>
            {receipt ? (
              <div className="mt-5">
                <CheckCircle2 className="text-lime" />
                <p className="mt-4 text-2xl font-black">Successful</p>
                <p className="mt-2 break-all text-white/60">{receipt.internalReference}</p>
              </div>
            ) : (
              <p className="mt-4 leading-7 text-white/60">Your receipt appears here after a successful wallet transfer.</p>
            )}
          </aside>
        </section>
      </div>
    </main>
  );
}
