"use client";
import Wordmark from "../components/Wordmark";
import Sculpture from "../components/Sculpture";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../auth";
import { API, saveToken } from "@/lib/api";
export default function Register() {
  const router = useRouter();
  const { user, refresh } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.detail ?? "Could not create account");
      await saveToken(d.access_token);
      await refresh();
      router.replace("/dashboard");
    } catch (x) {
      setError(x instanceof Error ? x.message : "Could not register");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="entry-route grid min-h-screen place-items-center px-5 py-12">
      <Sculpture name="gift" />
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 shadow-soft"
      >
        <Wordmark />
        <h1 className="mt-9 text-3xl font-extrabold tracking-tight">
          Let’s get you started
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Choose how you’d like to use Perkly.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-2">
          {["customer", "advertiser"].map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => setRole(r)}
              className={`rounded-xl border px-3 py-3 text-sm font-bold capitalize ${role === r ? "border-forest bg-mint text-forest" : "border-slate-200 text-slate-500"}`}
            >
              {r}
            </button>
          ))}
        </div>
        <label className="mt-5 block text-xs font-bold">
          {role === "advertiser" ? "Contact name" : "Your name"}
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-forest"
          />
        </label>
        <label className="mt-4 block text-xs font-bold">
          Email
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-forest"
          />
        </label>
        <label className="mt-4 block text-xs font-bold">
          Password
          <input
            required
            minLength={8}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-forest"
          />
          <span className="mt-1 block font-normal text-slate-400">
            At least 8 characters
          </span>
        </label>
        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          disabled={busy}
          className="mt-6 w-full rounded-xl bg-forest py-3.5 text-sm font-bold text-white disabled:opacity-60"
        >
          {busy ? "Creating account…" : "Create account"}
        </button>
        <p className="mt-5 text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-forest">
            Log in
          </Link>
        </p>
        <p className="mt-4 text-center text-[11px] text-slate-400">
          Campaigns, deliveries and rewards are simulated for this MVP.
        </p>
      </form>
    </main>
  );
}
