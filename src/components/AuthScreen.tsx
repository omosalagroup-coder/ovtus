"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Brand } from "@/components/Brand";
import { api } from "@/lib/client-api";

const copy: Record<string, { title: string; body: string; action: string }> = {
  register: { title: "Create your Ovtus account", body: "Start with secure email verification, wallet setup, and transaction PIN protection.", action: "Create account" },
  login: { title: "Welcome back", body: "Sign in to pay bills, fund your wallet, and manage receipts.", action: "Login" },
  "forgot-password": { title: "Recover your account", body: "Enter your email and receive a secure password reset link.", action: "Send reset link" },
  "verify-email": { title: "Verify email", body: "Enter the verification code sent to your mailbox.", action: "Verify email" },
  "transaction-pin": { title: "Create transaction PIN", body: "Set a PIN required before bill payments, eSIM purchases, and transfers.", action: "Save PIN" },
  "reset-password": { title: "Reset password", body: "Create a new password and keep your wallet access protected.", action: "Reset password" }
};

export function AuthScreen({ mode }: { mode: keyof typeof copy }) {
  const content = copy[mode];
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setStatus("");
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());
    const endpoint =
      mode === "register" ? "/api/auth/register" :
      mode === "login" ? "/api/auth/login" :
      mode === "forgot-password" ? "/api/auth/forgot-password" :
      mode === "verify-email" ? "/api/auth/verify-email" :
      mode === "transaction-pin" ? "/api/auth/transaction-pin" :
      "/api/auth/reset-password";

    try {
      const result = await api<{ userId?: string }>(endpoint, { method: "POST", body: JSON.stringify(body) });
      if (result.userId) localStorage.setItem("ovtus_user_id", result.userId);
      setStatus("Done. Ovtus saved this step successfully.");
      if (mode === "register" || mode === "login") router.push("/dashboard");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  const needsPin = mode === "transaction-pin";
  const needsPassword = mode === "register" || mode === "login" || mode === "reset-password";
  const savedUserId = typeof window !== "undefined" ? localStorage.getItem("ovtus_user_id") ?? "" : "";

  return (
    <main className="grid min-h-screen bg-[#eef5f1] lg:grid-cols-[0.95fr_1.05fr]">
      <section className="hidden bg-ink p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <Brand />
        <div>
          <p className="text-sm font-black uppercase tracking-[0.2em] text-lime">Secure access</p>
          <h1 className="mt-4 max-w-xl text-5xl font-black leading-tight">Move from signup to verified wallet in a few calm steps.</h1>
          <p className="mt-5 max-w-lg leading-7 text-white/60">JWT/session auth, email verification, reset flows, role access, audit logs, and PIN-confirmed transactions.</p>
        </div>
      </section>
      <section className="flex items-center justify-center p-5">
        <form onSubmit={submit} className="w-full max-w-md rounded-[8px] bg-white p-6 shadow-xl ring-1 ring-ink/6">
          <Brand />
          <h2 className="mt-8 text-3xl font-black">{content.title}</h2>
          <p className="mt-2 leading-7 text-ink/58">{content.body}</p>
          <div className="mt-7 space-y-4">
            {(needsPin || mode === "verify-email") && <input name="userId" defaultValue={savedUserId} className="w-full rounded-[8px] border border-ink/10 px-4 py-3" placeholder="User ID" required />}
            {mode === "register" && <input name="name" className="w-full rounded-[8px] border border-ink/10 px-4 py-3" placeholder="Full name" required />}
            {!needsPin && <input name="email" className="w-full rounded-[8px] border border-ink/10 px-4 py-3" placeholder="Email address" type="email" required />}
            {needsPin && <input name="pin" className="w-full rounded-[8px] border border-ink/10 px-4 py-3" placeholder="4-digit transaction PIN" type="password" maxLength={6} required />}
            {(mode === "verify-email" || mode === "reset-password") && <input name="code" className="w-full rounded-[8px] border border-ink/10 px-4 py-3" placeholder="Verification or reset code" required />}
            {needsPassword && <input name="password" className="w-full rounded-[8px] border border-ink/10 px-4 py-3" placeholder="Password" type="password" required />}
          </div>
          <button disabled={loading} className="mt-6 w-full rounded-full bg-ink px-5 py-3 font-black text-white transition hover:bg-reef disabled:opacity-60">{loading ? "Working..." : content.action}</button>
          {status && <p className="mt-4 rounded-[8px] bg-[#eef5f1] p-3 text-sm font-bold text-ink/70">{status}</p>}
          <div className="mt-5 flex justify-between text-sm font-bold text-reef">
            <Link href="/auth/login">Login</Link>
            <Link href="/auth/register">Register</Link>
            <Link href="/auth/forgot-password">Forgot?</Link>
          </div>
        </form>
      </section>
    </main>
  );
}
