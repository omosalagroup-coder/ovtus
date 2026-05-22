"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, QrCode } from "lucide-react";
import { Brand } from "@/components/Brand";
import { api } from "@/lib/client-api";

export function EsimStore() {
  const [countries, setCountries] = useState<any[]>([]);
  const [plans, setPlans] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => {
    api<any[]>("/api/esim/countries").then(setCountries);
    api<any[]>("/api/esim/plans").then((items) => { setPlans(items); setSelected(items[0]); });
  }, []);

  const filtered = useMemo(() => plans.filter((plan) => `${plan.country} ${plan.name} ${plan.region}`.toLowerCase().includes(query.toLowerCase())), [plans, query]);

  return (
    <main className="min-h-screen bg-[#eef5f1] p-4 text-ink">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between rounded-[8px] bg-white p-4 ring-1 ring-ink/6">
          <Brand />
          <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-black text-white"><ArrowLeft size={16} /> Dashboard</Link>
        </header>
        <section className="mt-5 rounded-[8px] bg-ink p-6 text-white">
          <h1 className="text-4xl font-black">eSIM store</h1>
          <p className="mt-3 max-w-2xl text-white/60">Search countries and regions, buy permanent or temporary eSIM plans, and deliver QR activation details by email.</p>
        </section>
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_340px]">
          <div className="rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
            <input value={query} onChange={(event) => setQuery(event.target.value)} className="w-full rounded-[8px] border border-ink/10 px-4 py-3" placeholder="Search country or region" />
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {filtered.map((plan) => (
                <button key={plan.code} onClick={() => setSelected(plan)} className={`rounded-[8px] p-4 text-left ring-1 ${selected?.code === plan.code ? "bg-lime ring-lime" : "bg-[#f6faf8] ring-ink/6"}`}>
                  <p className="font-black">{plan.name}</p>
                  <p className="mt-1 text-sm text-ink/55">{plan.country} - {plan.region} - {plan.days} days</p>
                  <p className="mt-4 font-black">NGN {plan.amount.toLocaleString()}</p>
                </button>
              ))}
            </div>
          </div>
          <aside className="rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
            <QrCode className="text-reef" />
            <h2 className="mt-4 text-2xl font-black">Activation preview</h2>
            <p className="mt-2 text-ink/60">{selected ? `${selected.name} for ${selected.country}` : "Select a plan"}</p>
            <div className="mt-5 grid aspect-square place-items-center rounded-[8px] bg-[#f6faf8]">
              <QrCode size={92} className="text-ink/25" />
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm font-black text-reef"><CheckCircle2 size={18} /> QR and activation code are emailed after payment.</p>
            <Link href="/pay" className="mt-5 inline-flex w-full justify-center rounded-full bg-ink px-5 py-3 font-black text-white">Buy from Pay</Link>
          </aside>
        </div>
        <p className="mt-5 text-sm font-bold text-ink/45">Countries loaded: {countries.length}</p>
      </div>
    </main>
  );
}
