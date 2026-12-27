"use client";
import Wordmark from "../components/Wordmark";
import Sculpture from "../components/Sculpture";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../auth";
import { API, saveToken } from "@/lib/api";
export default function Login() {
  const router = useRouter();
  const { user, refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      const r = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.detail ?? "Could not log in");
      await saveToken(d.access_token);
      await refresh();
      router.replace("/dashboard");
    } catch (x) {
      setError(x instanceof Error ? x.message : "Could not log in");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="entry-route grid min-h-screen place-items-center px-5 py-12">
      <Sculpture name="key" />
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 shadow-soft"
      >
        <Wordmark />
        <h1 className="mt-9 text-3xl font-extrabold tracking-tight">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Log in to pick up where you left off.
        </p>
        <label className="mt-7 block text-xs font-bold">
          Email
          <input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-forest"
          />
        </label>
        <label className="mt-4 block text-xs font-bold">
          Password
          <input
            required
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-forest"
          />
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
          {busy ? "Logging in…" : "Log in"}
        </button>
        <p className="mt-5 text-center text-sm text-slate-500">
          New to Perkly?{" "}
          <Link href="/register" className="font-bold text-forest">
            Create an account
          </Link>
        </p>
      </form>
    </main>
  );
}
