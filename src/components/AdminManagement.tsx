"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Database } from "lucide-react";
import { Brand } from "@/components/Brand";
import { api } from "@/lib/client-api";

const sections = ["users", "transactions", "wallets", "cards", "esimOrders", "tickets", "apiLogs"];

export function AdminManagement() {
  const [data, setData] = useState<any>({});
  const [active, setActive] = useState("users");
  const [status, setStatus] = useState("");

  useEffect(() => {
    api<any>("/api/admin/management").then(setData).catch((error) => setStatus(error.message));
  }, []);

  async function adminFreeze(cardId: string, freeze: boolean) {
    try {
      const result = await api<any>("/api/admin/cards/freeze", { method: "POST", body: JSON.stringify({ cardId, freeze, reason: "Admin card control" }) });
      setStatus(`${result.cardName} is now ${result.status}`);
      const refreshed = await api<any>("/api/admin/management");
      setData(refreshed);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Card action failed");
    }
  }

  return (
    <main className="min-h-screen bg-[#eef5f1] p-4 text-ink">
      <div className="mx-auto max-w-7xl">
        <header className="flex items-center justify-between rounded-[8px] bg-white p-4 ring-1 ring-ink/6">
          <Brand />
          <Link href="/admin" className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-black text-white"><ArrowLeft size={16} /> Admin</Link>
        </header>
        <section className="mt-5 rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
          <div className="flex items-center gap-3">
            <Database className="text-reef" />
            <h1 className="text-2xl font-black">Management tables</h1>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {sections.map((section) => (
              <button key={section} onClick={() => setActive(section)} className={`rounded-full px-4 py-2 text-sm font-black ${active === section ? "bg-ink text-white" : "bg-[#f6faf8] text-ink/60"}`}>{section}</button>
            ))}
          </div>
          {status && <p className="mt-4 rounded-[8px] bg-lime/60 p-3 font-black">{status}</p>}
          <div className="mt-5 overflow-x-auto rounded-[8px] bg-[#f6faf8] p-4">
            {active === "cards" ? (
              <div className="grid gap-3">
                {(data.cards ?? []).map((card: any) => (
                  <div key={card.id} className="rounded-[8px] bg-white p-4">
                    <p className="font-black">{card.cardName} - **** {card.last4}</p>
                    <p className="mt-1 text-sm text-ink/55">Status: {card.status} | Balance: ${Number(card.balance).toFixed(2)}</p>
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => adminFreeze(card.id, true)} className="rounded-full bg-ink px-4 py-2 text-sm font-black text-white">Freeze</button>
                      <button onClick={() => adminFreeze(card.id, false)} className="rounded-full bg-lime px-4 py-2 text-sm font-black text-ink">Unfreeze</button>
                    </div>
                  </div>
                ))}
                {!(data.cards ?? []).length && <p className="font-bold text-ink/50">No cards found.</p>}
              </div>
            ) : (
              <pre className="text-xs leading-6">{JSON.stringify(data[active] ?? [], null, 2)}</pre>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
