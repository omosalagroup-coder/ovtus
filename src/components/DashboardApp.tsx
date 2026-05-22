"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Bell, CreditCard, Home, LockKeyhole, LogOut, Menu, MoreHorizontal, PiggyBank, Send, Settings, Shield, ShoppingBag, TicketCheck, UserCheck, WalletCards } from "lucide-react";
import { Brand } from "@/components/Brand";
import { services, transactions, walletActions } from "@/lib/data";
import { api } from "@/lib/client-api";

const moreItems = ["Hire Purchase", "Security", "Settings", "Support", "Logout"];

export function DashboardApp() {
  const [panel, setPanel] = useState("Home");
  const [data, setData] = useState<any>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    api<any>("/api/dashboard").then(setData).catch((error) => setNotice(error.message));
  }, []);

  const balance = useMemo(() => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(data?.wallet?.balance ?? 284920.5), [data]);

  return (
    <main className="min-h-screen bg-[#eef5f1] pb-24 text-ink md:pb-0">
      <div className="mx-auto grid max-w-7xl gap-5 px-4 py-5 md:grid-cols-[230px_1fr]">
        <aside className="hidden rounded-[8px] bg-ink p-4 text-white md:block">
          <Brand />
          <div className="mt-8 space-y-2">
            {["Home", "Send", "Pay", "Card", "More"].map((item) => (
              <button key={item} onClick={() => item === "Send" ? location.href = "/send" : item === "Card" ? location.href = "/cards" : setPanel(item)} className={`flex w-full items-center gap-3 rounded-[8px] px-4 py-3 text-left text-sm font-bold ${panel === item ? "bg-lime text-ink" : "text-white/70 hover:bg-white/8"}`}>
                {item === "Home" && <Home size={18} />}
                {item === "Send" && <Send size={18} />}
                {item === "Pay" && <ShoppingBag size={18} />}
                {item === "Card" && <CreditCard size={18} />}
                {item === "More" && <MoreHorizontal size={18} />}
                {item}
              </button>
            ))}
          </div>
        </aside>

        <section className="space-y-5">
          <header className="flex items-center justify-between rounded-[8px] bg-white p-4 ring-1 ring-ink/6">
            <div>
              <p className="text-sm font-bold text-ink/50">Welcome back</p>
              <h1 className="text-2xl font-black">{data?.user?.name ?? "Adaeze"}, your bills are under control.</h1>
            </div>
            <div className="flex items-center gap-2">
              <button className="grid h-11 w-11 place-items-center rounded-full bg-[#eef5f1]"><Bell size={20} /></button>
              <button className="grid h-11 w-11 place-items-center rounded-full bg-ink text-white md:hidden"><Menu size={20} /></button>
            </div>
          </header>

          <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
            <motion.div layout className="rounded-[8px] bg-ink p-6 text-white shadow-2xl">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-white/55">Wallet balance</p>
                  <p className="mt-3 text-5xl font-black">{balance}</p>
                  <p className="mt-3 text-sm text-mint">Account verification: {data?.user?.kycStatus ?? "Tier 1 verified"}</p>
                </div>
                <WalletCards className="text-lime" size={34} />
              </div>
              <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {walletActions.map(({ title, detail, icon: Icon }) => (
                  title === "Fund" || title === "Receive" || title === "Send" ? (
                    <Link key={title} href={title === "Send" ? "/send" : title === "Receive" ? "/receive" : "/wallet/fund"} className="rounded-[8px] bg-white/8 p-4 text-left ring-1 ring-white/10 transition hover:bg-white/14">
                      <Icon className="text-lime" size={22} />
                      <p className="mt-3 font-black">{title}</p>
                      <p className="mt-1 text-xs leading-5 text-white/50">{detail}</p>
                    </Link>
                  ) : (
                    <button key={title} onClick={() => setPanel(title)} className="rounded-[8px] bg-white/8 p-4 text-left ring-1 ring-white/10 transition hover:bg-white/14">
                      <Icon className="text-lime" size={22} />
                      <p className="mt-3 font-black">{title}</p>
                      <p className="mt-1 text-xs leading-5 text-white/50">{detail}</p>
                    </button>
                  )
                ))}
              </div>
            </motion.div>

            <div className="rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black">Notifications</h2>
                <span className="rounded-full bg-mint/15 px-3 py-1 text-xs font-black text-reef">{data?.notifications?.length ?? 3} new</span>
              </div>
              <div className="mt-4 space-y-3">
                {(data?.notifications?.length ? data.notifications : [
                  { title: "Monnify virtual account ready", body: "Transaction alerts and support updates land here." },
                  { title: "MTN data moved to processing", body: "Transaction alerts and support updates land here." },
                  { title: "Referral reward unlocked", body: "Transaction alerts and support updates land here." }
                ]).map((item: any) => (
                  <div key={item.title} className="rounded-[8px] bg-[#f6faf8] p-4">
                    <p className="font-bold">{item.title}</p>
                    <p className="mt-1 text-sm text-ink/55">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {notice && <div className="rounded-[8px] bg-lime/60 p-4 font-black text-ink">{notice}</div>}
          <Panel panel={panel} dynamic={data} />

          <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
              <h2 className="text-xl font-black">Quick services</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5 lg:grid-cols-2">
                {services.map(({ name, icon: Icon, color }) => (
                  <button key={name} onClick={() => (location.href = name.includes("eSIM") ? "/esim" : name === "Dollar Card" ? "/cards" : "/pay")} className="flex items-center gap-3 rounded-[8px] bg-[#f6faf8] p-3 text-left font-bold">
                    <span className={`grid h-10 w-10 place-items-center rounded-[8px] ${color}`}><Icon size={19} /></span>
                    {name}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black">Recent transactions</h2>
                <span className="text-sm font-black text-reef">View all</span>
              </div>
              <div className="mt-4 divide-y divide-ink/8">
                {(data?.transactions?.length ? data.transactions.map((txn: any) => ({
                  title: txn.narration,
                  ref: txn.internalReference,
                  amount: `${txn.type === "WalletFunding" ? "+" : "-"}${new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" }).format(Number(txn.amount))}`,
                  status: txn.status,
                  date: new Date(txn.createdAt).toLocaleString()
                })) : transactions).map((txn: any) => (
                  <div key={txn.ref} className="flex items-center justify-between py-4">
                    <div>
                      <p className="font-black">{txn.title}</p>
                      <p className="text-sm text-ink/50">{txn.ref} - {txn.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black">{txn.amount}</p>
                      <p className={`text-xs font-black ${txn.status === "Successful" ? "text-reef" : "text-clay"}`}>{txn.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
            <h2 className="text-xl font-black">Referral section</h2>
            <p className="mt-2 text-ink/60">Invite friends with code <span className="font-black text-reef">{data?.user?.referralCode ?? "OVT-ADE-481"}</span> and track rewards after their first successful bill payment.</p>
          </div>
        </section>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-ink/8 bg-white px-2 py-2 md:hidden">
        {["Home", "Send", "Pay", "Card", "More"].map((item) => (
          <button key={item} onClick={() => item === "Send" ? location.href = "/send" : item === "Card" ? location.href = "/cards" : setPanel(item)} className={`grid justify-items-center gap-1 rounded-[8px] px-2 py-2 text-xs font-black ${panel === item ? "bg-ink text-white" : "text-ink/55"}`}>
            {item === "Home" && <Home size={19} />}
            {item === "Send" && <Send size={19} />}
            {item === "Pay" && <ShoppingBag size={19} />}
            {item === "Card" && <CreditCard size={19} />}
            {item === "More" && <MoreHorizontal size={19} />}
            {item}
          </button>
        ))}
      </nav>
    </main>
  );
}

function Panel({ panel, dynamic }: { panel: string; dynamic?: any }) {
  if (panel === "Save") {
    return <ActionPanel icon={<PiggyBank />} title="Savings details" body={`Savings balance ${dynamic?.savings?.[0]?.balance ?? "NGN 62,400"}. Active plans, savings history, autosaves, manual top-ups, and goal withdrawals appear here.`} />;
  }
  if (panel === "Borrow") {
    return <ActionPanel icon={<TicketCheck />} title="Available loan offers" body="Starter credit NGN 50,000 at 4.5%, merchant advance NGN 120,000, and salary bridge NGN 200,000. Repayments are shown before acceptance." />;
  }
  if (panel === "Invest") {
    return <ActionPanel icon={<UserCheck />} title="Investment opportunities" body="Explore Nigerian equities, treasury funds, dollar notes, and fintech baskets with ROI estimates and a portfolio overview." />;
  }
  if (panel === "More") {
    return (
      <div className="rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
        <h2 className="text-xl font-black">More</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-5">
          {moreItems.map((item) => (
            <button key={item} onClick={async () => item === "Logout" && api("/api/auth/logout", { method: "POST", body: "{}" }).then(() => location.href = "/")} className="flex items-center justify-center gap-2 rounded-[8px] bg-[#f6faf8] p-4 font-black">
              {item === "Security" && <Shield size={18} />}
              {item === "Settings" && <Settings size={18} />}
              {item === "Logout" && <LogOut size={18} />}
              {item !== "Security" && item !== "Settings" && item !== "Logout" && <LockKeyhole size={18} />}
              {item}
            </button>
          ))}
        </div>
      </div>
    );
  }
  return <ActionPanel icon={<WalletCards />} title={`${panel} workspace`} body="This workspace supports wallet actions, internal transfers, bill categories, cards, payment confirmation, transaction PIN, receipts, and provider status." />;
}

function ActionPanel({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
      <div className="flex items-start gap-4">
        <span className="grid h-12 w-12 place-items-center rounded-[8px] bg-lime text-ink">{icon}</span>
        <div>
          <h2 className="text-xl font-black">{title}</h2>
          <p className="mt-2 leading-7 text-ink/60">{body}</p>
        </div>
      </div>
    </motion.div>
  );
}
