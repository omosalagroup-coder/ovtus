"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, CreditCard, Eye, Loader2, Plus, ShieldCheck, Snowflake } from "lucide-react";
import { Brand } from "@/components/Brand";
import { api } from "@/lib/client-api";

const cardTypes = [
  { id: "standard", name: "Standard Virtual ATM Card", fee: 2, limit: "$500 monthly" },
  { id: "premium", name: "Premium Virtual ATM Card", fee: 5, limit: "$2,500 monthly" },
  { id: "business", name: "Business Virtual ATM Card", fee: 10, limit: "$10,000 monthly" }
];

export function DollarCardPage() {
  const [card, setCard] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [cardType, setCardType] = useState("standard");
  const [amount, setAmount] = useState("10");
  const [pin, setPin] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const selectedType = cardTypes.find((item) => item.id === cardType) ?? cardTypes[0];
  const exchangeRate = 1600;

  async function buyCard() {
    setLoading(true);
    try {
      const userId = localStorage.getItem("ovtus_user_id") ?? "";
      const result = await api<any>("/api/cards/create", {
        method: "POST",
        body: JSON.stringify({ userId, cardName: selectedType.name, cardType, transactionPin: pin, exchangeRate, idempotencyKey: crypto.randomUUID() })
      });
      setCard(result.card);
      setStatus(`Card purchased. Fee: $${result.feeUsd} / NGN ${Number(result.feeNgn).toLocaleString()}`);
      await loadHistory(result.card.id);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to buy card");
    } finally {
      setLoading(false);
    }
  }

  async function fundCard() {
    if (!card) return setStatus("Buy a virtual card first.");
    setLoading(true);
    try {
      const userId = localStorage.getItem("ovtus_user_id") ?? "";
      const result = await api<any>("/api/cards/fund", {
        method: "POST",
        body: JSON.stringify({ userId, cardId: card.id, amountUsd: Number(amount), exchangeRate, transactionPin: pin, idempotencyKey: crypto.randomUUID() })
      });
      setCard(result.card);
      setStatus("Card funded.");
      await loadHistory(result.card.id);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to fund card");
    } finally {
      setLoading(false);
    }
  }

  async function freezeCard() {
    if (!card) return;
    const result = await api<any>("/api/cards/freeze", { method: "POST", body: JSON.stringify({ cardId: card.id, freeze: card.status !== "Frozen" }) });
    setCard(result);
  }

  async function loadHistory(cardId: string) {
    const result = await api<any[]>("/api/cards/history", { method: "POST", body: JSON.stringify({ cardId }) });
    setHistory(result);
  }

  return (
    <main className="min-h-screen bg-[#eef5f1] p-4 text-ink">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between rounded-[8px] bg-white p-4 ring-1 ring-ink/6">
          <Brand />
          <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-black text-white"><ArrowLeft size={16} /> Dashboard</Link>
        </header>
        <section className="mt-5 grid gap-5 lg:grid-cols-[1fr_390px]">
          <div className="space-y-5">
            <div className="rounded-[8px] bg-ink p-6 text-white">
              <p className="text-sm font-black uppercase tracking-[0.18em] text-lime">Virtual ATM Dollar Card</p>
              <div className="mt-8 rounded-[18px] bg-[linear-gradient(135deg,#1a2a44,#24d3a2)] p-6 shadow-2xl">
                <div className="flex items-center justify-between">
                  <CreditCard size={34} />
                  <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-black">{card?.status ?? "Not purchased"}</span>
                </div>
                <p className="mt-12 text-2xl font-black">4539 **** **** {card?.last4 ?? "----"}</p>
                <div className="mt-8 flex items-end justify-between">
                  <div>
                    <p className="text-xs text-white/60">Balance</p>
                    <p className="text-3xl font-black">${Number(card?.balance ?? 0).toFixed(2)}</p>
                  </div>
                  <p className="font-black">OVTUS</p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button onClick={buyCard} disabled={loading} className="inline-flex items-center gap-2 rounded-full bg-lime px-5 py-3 font-black text-ink"><Plus size={18} /> Buy card</button>
                <button onClick={freezeCard} disabled={!card} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-black text-ink disabled:opacity-50"><Snowflake size={18} /> Freeze</button>
                <button onClick={() => card && loadHistory(card.id)} disabled={!card} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 font-black text-white disabled:opacity-50"><Eye size={18} /> History</button>
              </div>
            </div>

            <div className="rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
              <h2 className="text-xl font-black">Card transaction history</h2>
              <div className="mt-4 space-y-3">
                {history.length ? history.map((item) => (
                  <div key={item.id} className="flex items-center justify-between rounded-[8px] bg-[#f6faf8] p-4">
                    <div>
                      <p className="font-black">{item.description}</p>
                      <p className="text-sm text-ink/50">{item.type} - {item.status}</p>
                    </div>
                    <p className="font-black">${Number(item.amountUsd).toFixed(2)}</p>
                  </div>
                )) : <p className="text-ink/55">No card history yet.</p>}
              </div>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="rounded-[8px] bg-white p-6 ring-1 ring-ink/6">
              <h1 className="text-2xl font-black">Buy virtual ATM card</h1>
              <p className="mt-2 text-ink/60">Select card type, confirm KYC status, pay creation fee from wallet, and receive a virtual USD card.</p>
              <div className="mt-5 grid gap-3">
                {cardTypes.map((item) => (
                  <button key={item.id} onClick={() => setCardType(item.id)} className={`rounded-[8px] p-4 text-left ring-1 ${cardType === item.id ? "bg-lime ring-lime" : "bg-[#f6faf8] ring-ink/6"}`}>
                    <p className="font-black">{item.name}</p>
                    <p className="mt-1 text-sm text-ink/55">Fee ${item.fee} - {item.limit}</p>
                  </button>
                ))}
              </div>
              <div className="mt-5 rounded-[8px] bg-[#f6faf8] p-4">
                <p className="flex items-center gap-2 font-black text-reef"><ShieldCheck size={18} /> KYC required</p>
                <p className="mt-1 text-sm text-ink/55">Users must be verified before buying a card. Demo seed user is verified.</p>
              </div>
              <input value={pin} onChange={(event) => setPin(event.target.value)} type="password" maxLength={6} className="mt-4 w-full rounded-[8px] border border-ink/10 px-4 py-3" placeholder="Transaction PIN" />
              <button onClick={buyCard} disabled={loading} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 font-black text-white disabled:opacity-50">
                {loading ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />} Pay ${selectedType.fee} and create card
              </button>
            </div>

            <div className="rounded-[8px] bg-white p-6 ring-1 ring-ink/6">
              <h2 className="text-2xl font-black">Fund dollar card</h2>
              <p className="mt-2 text-ink/60">Debit NGN wallet, convert at configured rate, and credit the virtual USD card.</p>
              <div className="mt-6 space-y-4">
                <input value={amount} onChange={(event) => setAmount(event.target.value)} type="number" min="1" className="w-full rounded-[8px] border border-ink/10 px-4 py-3" placeholder="USD amount" />
                <button onClick={fundCard} disabled={loading || !card} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 font-black text-white disabled:opacity-50">
                  {loading ? <Loader2 className="animate-spin" size={18} /> : <CreditCard size={18} />} Fund card
                </button>
              </div>
            </div>
            {status && <p className="rounded-[8px] bg-lime/60 p-3 text-sm font-black text-ink">{status}</p>}
          </aside>
        </section>
      </div>
    </main>
  );
}
