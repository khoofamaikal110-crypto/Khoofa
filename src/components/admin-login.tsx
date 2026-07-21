"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { KeyRound, Loader2, Lock, ShieldCheck, User } from "lucide-react";
import { Logo } from "@/components/site-header";

export function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Login failed.");
      setUsername("");
      setPassword("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="texture-dots flex min-h-[75vh] items-center justify-center px-5 py-20">
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-[2.5rem] bg-paper p-8 text-center shadow-lift border border-ink/8"
      >
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ink text-cream shadow-soft">
          <Lock size={26} />
        </span>

        <Logo className="mt-5 block text-center" />

        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-rose/30 px-3 py-1 text-[11.5px] font-extrabold text-clay-deep uppercase tracking-wider">
          <ShieldCheck size={14} /> Owner Access Only
        </div>

        <p className="mt-2 text-[13.5px] font-semibold text-ink-soft">
          Enter your Owner username & password to access Khoofa Shopping ⭐ Control Panel.
        </p>

        <div className="mt-6 space-y-3 text-left">
          <div>
            <label className="block text-xs font-extrabold text-ink-soft uppercase mb-1">
              Username
            </label>
            <div className="flex h-13 items-center gap-2.5 rounded-2xl border border-ink/12 bg-cream px-4 focus-within:border-clay/60">
              <User size={18} className="shrink-0 text-ink-soft" />
              <input
                type="text"
                required
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Owner Username (e.g. RahibBaloch)"
                className="h-full w-full bg-transparent text-[14.5px] font-semibold outline-none placeholder:font-normal placeholder:text-ink-soft/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-ink-soft uppercase mb-1">
              Password
            </label>
            <div className="flex h-13 items-center gap-2.5 rounded-2xl border border-ink/12 bg-cream px-4 focus-within:border-clay/60">
              <KeyRound size={18} className="shrink-0 text-ink-soft" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="h-full w-full bg-transparent text-[14.5px] font-semibold outline-none"
              />
            </div>
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-xl bg-rose/40 px-4 py-2.5 text-[13px] font-bold text-clay-deep">
            {error}
          </p>
        )}

        <button
          disabled={pending}
          className="mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-full bg-clay text-[16px] font-bold text-cream shadow-soft transition-all hover:bg-clay-deep disabled:opacity-60"
        >
          {pending ? <Loader2 size={18} className="animate-spin" /> : null}
          {pending ? "Authenticating…" : "Unlock Owner Panel"}
        </button>

        <p className="mt-5 text-[12px] text-ink-soft leading-normal border-t border-ink/8 pt-4">
          Strictly restricted to store owner <strong>Rahib Ali Rind Baloch</strong>. Customers will be automatically redirected to the store.
        </p>
      </form>
    </div>
  );
}
