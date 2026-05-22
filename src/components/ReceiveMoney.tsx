"use client";

import Link from "next/link";
import { ArrowLeft, Copy, Link2, WalletCards } from "lucide-react";
import { Brand } from "@/components/Brand";

export function ReceiveMoney() {
  const paymentLink = "https://pay.ovtusng.com/demo";
  const account = { bankName: "Ovtus Mock Bank", accountNumber: "9930048102", accountName: "OVTUS / Demo User" };
  return (
    <main className="min-h-screen bg-[#eef5f1] p-4 text-ink">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between rounded-[8px] bg-white p-4 ring-1 ring-ink/6">
          <Brand />
          <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-black text-white"><ArrowLeft size={16} /> Dashboard</Link>
        </header>
        <section className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="rounded-[8px] bg-ink p-6 text-white">
            <WalletCards className="text-lime" size={36} />
            <h1 className="mt-8 text-4xl font-black">Receive money</h1>
            <p className="mt-4 leading-7 text-white/60">Share your virtual account or payment link. Monnify webhooks credit the wallet after verified payment.</p>
            <Link href="/wallet/fund" className="mt-8 inline-flex rounded-full bg-lime px-5 py-3 font-black text-ink">Generate funding channel</Link>
          </div>
          <div className="space-y-4">
            <Card label="Bank" value={account.bankName} />
            <Card label="Account Number" value={account.accountNumber} copy />
            <Card label="Account Name" value={account.accountName} />
            <Card label="Payment Link" value={paymentLink} copy icon={<Link2 size={18} />} />
          </div>
        </section>
      </div>
    </main>
  );
}

function Card({ label, value, copy, icon }: { label: string; value: string; copy?: boolean; icon?: React.ReactNode }) {
  return (
    <div className="rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
      <p className="text-xs font-black uppercase tracking-[0.16em] text-ink/45">{label}</p>
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="break-all text-xl font-black">{value}</p>
        {copy && <button onClick={() => navigator.clipboard.writeText(value)} className="grid h-10 w-10 place-items-center rounded-full bg-ink text-white">{icon ?? <Copy size={18} />}</button>}
      </div>
    </div>
  );
}
