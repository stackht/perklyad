"use client";
import { useState } from "react";
import { request } from "@/lib/api";
export type Campaign = {
  id: number;
  title: string;
  brand_name: string;
  category: string;
  reward: number;
  status: string;
  end_date: string;
  budget: number;
  spent: number;
};
export default function AdminCampaign({
  campaign,
  done,
}: {
  campaign: Campaign;
  done: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function act(status: string) {
    setBusy(true);
    setErr("");
    try {
      await request(`/admin/campaigns/${campaign.id}/review`, {
        method: "POST",
        body: JSON.stringify({ status }),
      });
      done();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="rounded-2xl border dash-line dash-panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="text-[0.8125rem] font-bold uppercase tracking-widest dash-muted">
            {campaign.brand_name} · {campaign.category}
          </span>
          <h3 className="mt-1 font-extrabold">{campaign.title}</h3>
          <p className="mt-2 text-sm dash-muted">
            Reward ₹{campaign.reward} · Budget ₹{campaign.budget}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            disabled={busy}
            onClick={() => act("approved")}
            className="rounded-lg dash-primary px-4 py-2 text-sm font-bold text-white"
          >
            Approve
          </button>
          <button
            disabled={busy}
            onClick={() => act("rejected")}
            className="rounded-lg border dash-line px-4 py-2 text-sm font-bold"
          >
            Reject
          </button>
        </div>
      </div>
      {err && <p className="mt-2 text-sm dash-danger">{err}</p>}
    </div>
  );
}
