"use client";
import { useEffect, useState } from "react";
import { request } from "@/lib/api";
import { Protected } from "../../auth";
import { BarChart3, MousePointerClick, Users, IndianRupee } from "lucide-react";
type S = {
  campaigns: number;
  active_campaigns: number;
  budget: number;
  spend: number;
  audience: number;
  engagements: number;
  conversions: number;
};
export default function Analytics() {
  const [s, setS] = useState<S | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    request<S>("/advertiser/summary")
      .then(setS)
      .catch((e) => setErr(e.message));
  }, []);
  const cards: [string, React.ReactNode, React.ElementType][] = [
    ["Eligible audience", s?.audience ?? "—", Users],
    ["Verified engagements", s?.engagements ?? "—", MousePointerClick],
    ["Conversions", s?.conversions ?? "—", BarChart3],
    ["Campaign budget", `₹${s?.budget ?? "—"}`, IndianRupee],
    ["Simulated spend", `₹${s?.spend ?? "—"}`, IndianRupee],
    ["Active campaigns", s?.active_campaigns ?? "—", BarChart3],
  ];
  return (
    <Protected roles={["advertiser"]}>
      <p className="text-[0.8125rem] font-extrabold uppercase tracking-widest dash-accent">
        Advertiser space
      </p>
      <h1 className="mt-2 text-3xl font-extrabold">Campaign analytics</h1>
      <p className="mt-2 text-sm dash-muted">
        All figures below reflect simulated demo events.
      </p>
      {err && <p className="mt-4 text-sm dash-danger">{err}</p>}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([title, value, Icon]) => (
          <div
            key={title}
            className="rounded-2xl border dash-line dash-panel p-5"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl dash-soft dash-accent">
              <Icon size={17} />
            </span>
            <p className="mt-4 text-sm font-bold dash-muted">{title}</p>
            <p className="mt-1 text-3xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 rounded-xl dash-soft p-4 text-sm dash-muted">
        Simulated delivery, clicks, engagement, conversion and reward events are
        not real-world results.
      </p>
    </Protected>
  );
}
