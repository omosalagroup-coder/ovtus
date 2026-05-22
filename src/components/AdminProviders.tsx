"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, Loader2, PlugZap, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/Brand";
import { api } from "@/lib/client-api";

const providers = ["monnify", "quickteller", "esim", "dollar-card", "kyc", "email", "sms", "push"];

export function AdminProviders() {
  const [selected, setSelected] = useState("monnify");
  const [mode, setMode] = useState("mock");
  const [records, setRecords] = useState<any[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    api<any[]>("/api/admin/providers").then(setRecords).catch((error) => setStatus(error.message));
  }

  useEffect(() => {
    load();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const form = new FormData(event.currentTarget);
    const publicConfig = {
      baseUrl: String(form.get("baseUrl") ?? ""),
      terminalId: String(form.get("terminalId") ?? ""),
      webhookUrl: String(form.get("webhookUrl") ?? "")
    };
    const secrets = {
      apiKey: String(form.get("apiKey") ?? ""),
      secretKey: String(form.get("secretKey") ?? ""),
      clientId: String(form.get("clientId") ?? "")
    };
    try {
      await api("/api/admin/providers", { method: "POST", body: JSON.stringify({ provider: selected, mode, publicConfig, secrets }) });
      setStatus("Provider settings saved and encrypted.");
      await load();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to save settings");
    } finally {
      setLoading(false);
    }
  }

  async function test() {
    setLoading(true);
    try {
      const result = await api<any>("/api/admin/providers/test", { method: "POST", body: JSON.stringify({ provider: selected }) });
      setStatus(`${result.provider}: ${result.status}`);
      await load();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Test failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-ink p-4 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between rounded-[8px] bg-white/7 p-4 ring-1 ring-white/10">
          <Brand />
          <Link href="/admin" className="inline-flex items-center gap-2 rounded-full bg-lime px-4 py-3 text-sm font-black text-ink"><ArrowLeft size={16} /> Admin</Link>
        </header>
        <section className="mt-5 grid gap-5 lg:grid-cols-[320px_1fr]">
          <aside className="rounded-[8px] bg-white p-5 text-ink">
            <h1 className="text-2xl font-black">Provider settings</h1>
            <div className="mt-5 space-y-2">
              {providers.map((provider) => (
                <button key={provider} onClick={() => setSelected(provider)} className={`flex w-full items-center gap-3 rounded-[8px] px-4 py-3 text-left font-black ${selected === provider ? "bg-lime" : "bg-[#f6faf8]"}`}>
                  <PlugZap size={18} /> {provider}
                </button>
              ))}
            </div>
          </aside>
          <form onSubmit={save} className="rounded-[8px] bg-white p-6 text-ink">
            <div className="flex items-center gap-3">
              <KeyRound className="text-reef" />
              <h2 className="text-2xl font-black">{selected}</h2>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-black text-ink/55">Mode</span>
                <select value={mode} onChange={(event) => setMode(event.target.value)} className="mt-2 w-full rounded-[8px] border border-ink/10 px-4 py-3">
                  <option>mock</option>
                  <option>sandbox</option>
                  <option>live</option>
                </select>
              </label>
              <Input name="baseUrl" label="Base URL" />
              <Input name="terminalId" label="Terminal / Contract / Merchant ID" />
              <Input name="webhookUrl" label="Webhook URL" />
              <Input name="clientId" label="Client ID" secret />
              <Input name="apiKey" label="API Key" secret />
              <Input name="secretKey" label="Secret Key" secret />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button disabled={loading} className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-black text-white">{loading ? <Loader2 className="animate-spin" size={18} /> : <ShieldCheck size={18} />} Save encrypted</button>
              <button onClick={test} type="button" disabled={loading} className="rounded-full bg-lime px-5 py-3 font-black text-ink">Test connection</button>
            </div>
            {status && <p className="mt-5 rounded-[8px] bg-[#eef5f1] p-3 text-sm font-black text-ink/70">{status}</p>}
            <div className="mt-8 grid gap-3">
              {records.map((record) => (
                <div key={record.provider} className="rounded-[8px] bg-[#f6faf8] p-4">
                  <p className="font-black">{record.provider} - {record.mode}</p>
                  <p className="mt-1 text-sm text-ink/55">Secrets: {JSON.stringify(record.maskedSecrets ?? {})}</p>
                  <p className="mt-1 text-sm text-ink/55">Last test: {record.lastTestStatus ?? "Not tested"}</p>
                </div>
              ))}
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

function Input({ name, label, secret }: { name: string; label: string; secret?: boolean }) {
  return (
    <label className="block">
      <span className="text-sm font-black text-ink/55">{label}</span>
      <input name={name} type={secret ? "password" : "text"} className="mt-2 w-full rounded-[8px] border border-ink/10 px-4 py-3" />
    </label>
  );
}
