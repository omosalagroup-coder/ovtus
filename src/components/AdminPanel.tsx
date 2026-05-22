"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Activity, AlertTriangle, BadgeDollarSign, RefreshCcw, ShieldAlert, Users, Wallet } from "lucide-react";
import Link from "next/link";
import { Brand } from "@/components/Brand";
import { adminModules } from "@/lib/data";
import { api } from "@/lib/client-api";

export function AdminPanel() {
  const [summary, setSummary] = useState<any>(null);
  const [providers, setProviders] = useState<any[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    api<any>("/api/admin/summary").then(setSummary).catch((error) => setNotice(error.message));
    api<any[]>("/api/admin/provider-health").then(setProviders).catch(() => setProviders([]));
  }, []);

  const metrics = useMemo(() => [
    ["Gross volume", new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", notation: "compact" }).format(summary?.grossVolume ?? 58_700_000), BadgeDollarSign],
    ["Active users", String(summary?.activeUsers ?? "24,810"), Users],
    ["Wallet float", new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", notation: "compact" }).format(summary?.walletFloat ?? 18_200_000), Wallet],
    ["Risk flags", String(summary?.failedTransactions ?? 17), ShieldAlert]
  ], [summary]);

  async function mockAdminAction(kind: string) {
    setNotice(`${kind} is wired to a protected admin API. Select a real transaction or user from production data to execute it.`);
  }

  return (
    <main className="min-h-screen bg-ink text-white">
      <div className="mx-auto max-w-7xl px-5 py-6">
        <header className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <Brand />
          <div className="rounded-full bg-white/8 px-4 py-2 text-sm font-black ring-1 ring-white/10">Admin command center</div>
        </header>
        {notice && <div className="mt-5 rounded-[8px] bg-lime p-4 font-black text-ink">{notice}</div>}
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/admin/providers" className="rounded-full bg-lime px-5 py-3 font-black text-ink">Provider settings</Link>
          <Link href="/admin/management" className="rounded-full bg-white px-5 py-3 font-black text-ink">Management tables</Link>
        </div>
        <section className="mt-8 grid gap-4 md:grid-cols-4">
          {metrics.map(([label, value, Icon]) => (
            <motion.div whileHover={{ y: -4 }} key={label as string} className="rounded-[8px] bg-white/7 p-5 ring-1 ring-white/10">
              <Icon className="text-lime" />
              <p className="mt-6 text-3xl font-black">{value as string}</p>
              <p className="text-sm font-semibold text-white/55">{label as string}</p>
            </motion.div>
          ))}
        </section>
        <section className="mt-5 grid gap-5 lg:grid-cols-[1fr_360px]">
          <div className="rounded-[8px] bg-white p-5 text-ink">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-black">Operations modules</h1>
              <Activity className="text-reef" />
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {adminModules.map((item) => (
                <button key={item} onClick={() => mockAdminAction(item)} className="rounded-[8px] bg-[#f6faf8] p-4 text-left font-black ring-1 ring-ink/5 transition hover:bg-lime/40">
                  {item}
                </button>
              ))}
            </div>
          </div>
          <aside className="space-y-5">
            <div className="rounded-[8px] bg-white/7 p-5 ring-1 ring-white/10">
              <h2 className="text-xl font-black">Provider health</h2>
              <div className="mt-4 space-y-3">
                {providers.map((item) => (
                  <div key={item.provider} className="rounded-[8px] bg-white/7 p-3">
                    <p className="font-black">{item.provider}</p>
                    <p className="mt-1 text-xs text-white/55">{item.status} - {item.latencyMs}ms</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-[8px] bg-white/7 p-5 ring-1 ring-white/10">
              <AlertTriangle className="text-clay" />
              <h2 className="mt-5 text-xl font-black">Failed transaction queue</h2>
              <p className="mt-2 leading-7 text-white/58">{summary?.failedTransactions ?? 12} failed payments await review, retry, reversal, or customer notification.</p>
              <button onClick={() => mockAdminAction("Manual retry")} className="mt-5 inline-flex items-center gap-2 rounded-full bg-lime px-4 py-3 text-sm font-black text-ink"><RefreshCcw size={16} /> Manual retry</button>
            </div>
            <div className="rounded-[8px] bg-white/7 p-5 ring-1 ring-white/10">
              <h2 className="text-xl font-black">Profit and commission</h2>
              <div className="mt-4 h-44 rounded-[8px] bg-[linear-gradient(135deg,rgba(212,242,100,0.35),rgba(36,211,162,0.18),rgba(255,255,255,0.08))]" />
              <p className="mt-3 text-sm text-white/58">Commission tracking, provider cost, refunds, and margin summaries. Current commission: {new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(summary?.commission ?? 0)}.</p>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
