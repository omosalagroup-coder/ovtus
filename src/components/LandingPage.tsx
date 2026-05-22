"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, Download, LockKeyhole, Smartphone, WalletCards } from "lucide-react";
import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/Button";
import { faq, services, trustStats } from "@/lib/data";

export function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_15%_10%,rgba(36,211,162,0.16),transparent_28%),radial-gradient(circle_at_80%_15%,rgba(244,111,78,0.12),transparent_30%),#f7faf8]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
        <Brand />
        <div className="hidden items-center gap-7 text-sm font-semibold text-ink/70 md:flex">
          <a href="#services">Services</a>
          <a href="#how">How it works</a>
          <a href="#faq">FAQs</a>
        </div>
        <div className="flex items-center gap-3">
          <Button href="/auth/login" variant="ghost">Login</Button>
          <Button href="/dashboard" className="hidden sm:inline-flex">Open app</Button>
        </div>
      </nav>

      <section className="mx-auto grid min-h-[calc(100vh-88px)] max-w-7xl items-center gap-12 px-5 pb-12 pt-6 lg:grid-cols-[1.02fr_0.98fr]">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-reef shadow-sm ring-1 ring-ink/5">
            <LockKeyhole size={16} /> Monnify, Quickteller, eSIM ready
          </div>
          <h1 className="max-w-4xl text-5xl font-black leading-[1.02] tracking-normal text-ink md:text-7xl">
            Fast, Secure & Reliable Bill Payments with Ovtus
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink/68">
            Fund your wallet, pay Nigerian bills, buy data, manage eSIMs, and monitor every transaction from one refined fintech workspace.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/auth/register">Create free account</Button>
            <Button href="#services" variant="ghost">Explore services</Button>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {trustStats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="glass rounded-[8px] p-4">
                <Icon className="mb-4 text-reef" size={22} />
                <p className="text-2xl font-black">{value}</p>
                <p className="text-xs font-semibold text-ink/50">{label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }} className="relative">
          <div className="rounded-[28px] bg-ink p-4 shadow-2xl">
            <div className="rounded-[22px] bg-[#0f1d30] p-5 text-white">
              <div className="flex items-center justify-between">
                <Brand />
                <span className="rounded-full bg-lime px-3 py-1 text-xs font-black text-ink">LIVE</span>
              </div>
              <div className="mt-8 rounded-[8px] bg-white/8 p-5 ring-1 ring-white/10">
                <p className="text-sm text-white/60">Wallet balance</p>
                <p className="mt-2 text-4xl font-black">₦284,920.50</p>
                <div className="mt-6 grid grid-cols-3 gap-3">
                  {["Fund", "Pay", "Send"].map((item) => (
                    <button key={item} className="rounded-[8px] bg-white px-3 py-3 text-sm font-black text-ink">{item}</button>
                  ))}
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {services.slice(0, 6).map(({ name, icon: Icon }) => (
                  <div key={name} className="rounded-[8px] bg-white/7 p-4 ring-1 ring-white/10">
                    <Icon className="text-mint" size={21} />
                    <p className="mt-3 text-sm font-bold">{name}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      <section id="services" className="mx-auto max-w-7xl px-5 py-20">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-black uppercase tracking-[0.22em] text-reef">Services</p>
            <h2 className="mt-3 text-4xl font-black text-ink">Everyday payments, one wallet.</h2>
          </div>
          <Link href="/pay" className="inline-flex items-center gap-2 font-black text-reef">Start a payment <ArrowUpRight size={18} /></Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {services.map(({ name, icon: Icon, color }) => (
            <motion.div whileHover={{ y: -5 }} key={name} className="rounded-[8px] bg-white p-5 shadow-sm ring-1 ring-ink/6">
              <div className={`grid h-12 w-12 place-items-center rounded-[8px] ${color}`}><Icon size={23} /></div>
              <p className="mt-5 font-black">{name}</p>
              <p className="mt-2 text-sm leading-6 text-ink/55">Instant validation, PIN confirmation, receipt, and wallet ledger.</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="how" className="bg-ink py-20 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-3">
          {[
            ["Choose", "Select a biller, product, or eSIM country plan."],
            ["Confirm", "Validate details, review charges, and enter transaction PIN."],
            ["Complete", "Ovtus debits the wallet, calls the provider, stores the transaction, and sends receipts."]
          ].map(([title, body], index) => (
            <div key={title} className="rounded-[8px] bg-white/7 p-7 ring-1 ring-white/10">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-lime font-black text-ink">{index + 1}</span>
              <h3 className="mt-7 text-2xl font-black">{title}</h3>
              <p className="mt-3 leading-7 text-white/62">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-20 lg:grid-cols-2">
        <div>
          <h2 className="text-4xl font-black">Why choose Ovtus</h2>
          <div className="mt-8 space-y-4">
            {["Original premium interface with dark and light surfaces", "Mock provider mode for fast testing", "Webhook verification, audit logs, and duplicate prevention", "Admin tools for refunds, retries, provider health, and fraud signals"].map((item) => (
              <div key={item} className="flex gap-3 rounded-[8px] bg-white p-4 ring-1 ring-ink/6">
                <CheckCircle2 className="shrink-0 text-reef" />
                <p className="font-semibold text-ink/75">{item}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="glass rounded-[8px] p-8">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-reef">Testimonials</p>
          <blockquote className="mt-5 text-3xl font-black leading-tight">“Ovtus feels calm, fast, and built for people who move money every day.”</blockquote>
          <p className="mt-5 font-semibold text-ink/55">Amara Okonkwo, Operations Lead</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/dashboard">View dashboard</Button>
            <Button href="/admin" variant="ghost">Admin panel</Button>
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-4xl px-5 py-20">
        <h2 className="text-center text-4xl font-black">FAQs</h2>
        <div className="mt-8 space-y-3">
          {faq.map(([question, answer]) => (
            <details key={question} className="rounded-[8px] bg-white p-5 ring-1 ring-ink/6">
              <summary className="cursor-pointer font-black">{question}</summary>
              <p className="mt-3 leading-7 text-ink/60">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="mx-auto max-w-7xl px-5 pb-10">
        <div className="rounded-[8px] bg-ink p-7 text-white md:flex md:items-center md:justify-between">
          <div>
            <Brand />
            <p className="mt-4 max-w-xl text-white/60">Download the future mobile app for bills, savings, credit, cards, and eSIM travel payments.</p>
          </div>
          <Button href="/dashboard" variant="dark" className="mt-6 md:mt-0"><Download size={16} /> Download app CTA</Button>
        </div>
      </footer>
    </main>
  );
}
