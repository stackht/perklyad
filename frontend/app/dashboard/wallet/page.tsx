"use client";
import { useEffect, useState } from "react";
import { request } from "@/lib/api";
import { Protected } from "../../auth";
import { IndianRupee, Clock3 } from "lucide-react";
type W = {
  balance: number;
  pending: number;
  lifetime: number;
  transactions: {
    id: number;
    amount: number;
    status: string;
    source: string;
    created_at: string;
  }[];
};
export default function Wallet() {
  const [w, setW] = useState<W | null>(null);
  const [msg, setMsg] = useState("");
  const load = () => {
    void request<W>("/customer/wallet")
      .then(setW)
      .catch((e) => setMsg(e.message));
  };
  useEffect(() => {
    load();
  }, []);
  async function payout() {
    try {
      await request("/customer/payouts", {
        method: "POST",
        body: JSON.stringify({ amount: w?.balance ?? 0 }),
      });
      setMsg("Simulated payout request submitted for admin review.");
      load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not submit request");
    }
  }
  return (
    <Protected roles={["customer"]}>
      <p className="text-[0.8125rem] font-extrabold uppercase tracking-widest dash-accent">
        Customer space
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
        Your wallet
      </h1>
      <p className="mt-2 text-sm dash-muted">
        Simulated rewards only. No real money is transferred.
      </p>
      <div className="mt-7 grid gap-4 sm:grid-cols-3">
        {[
          ["Available", `₹${w?.balance ?? "—"}`],
          ["Pending", `₹${w?.pending ?? "—"} `],
          ["Lifetime", `₹${w?.lifetime ?? "—"}`],
        ].map(([a, b]) => (
          <div key={a} className="rounded-2xl border dash-line dash-panel p-5">
            <p className="text-sm font-bold dash-muted">{a.toUpperCase()}</p>
            <p className="mt-3 flex items-center text-3xl font-extrabold">
              <IndianRupee size={23} />
              {b.replace("₹", "")}
            </p>
          </div>
        ))}
      </div>
      <button
        onClick={payout}
        disabled={!w?.balance}
        className="mt-5 rounded-xl dash-primary px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
      >
        Request simulated payout
      </button>
      {msg && <p className="mt-3 text-sm dash-muted">{msg}</p>}
      <h2 className="mb-3 mt-9 text-lg font-extrabold">Reward history</h2>
      {w?.transactions.length ? (
        <div className="space-y-2">
          {w.transactions.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between rounded-xl border dash-line dash-panel p-4"
            >
              <div>
                <p className="text-sm font-bold">{t.source}</p>
                <p className="mt-1 text-sm dash-muted">
                  {new Date(t.created_at).toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <p className="font-extrabold dash-accent">+₹{t.amount}</p>
                <p className="mt-1 text-[0.8125rem] capitalize dash-muted">
                  {t.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed dash-line dash-panel p-7 text-center text-sm dash-muted">
          <Clock3 className="mx-auto mb-2 dash-muted" />
          No reward events yet. Qualifying demo interactions show up here.
        </div>
      )}
    </Protected>
  );
}
