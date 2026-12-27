"use client";
import { useAuth } from "../../auth";
import ReviewCard from "../ReviewCard";
import { useEffect, useState } from "react";
import Link from "next/link";
import { request } from "@/lib/api";
import { Protected } from "../../auth";
import { Plus } from "lucide-react";
type C = {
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
export default function Campaigns() {
  const { user } = useAuth();
  return user?.role === "admin" ? (
    <Approvals />
  ) : (
    <Protected roles={["advertiser"]}>
      <CampaignList />
    </Protected>
  );
}
function CampaignList() {
  const [data, setData] = useState<C[]>([]);
  const [err, setErr] = useState("");
  useEffect(() => {
    if (data.length && location.hash)
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ block: "center" });
  }, [data]);
  useEffect(() => {
    void request<C[]>("/advertiser/campaigns")
      .then(setData)
      .catch((e) => setErr(e.message));
  }, []);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.8125rem] font-extrabold uppercase tracking-widest dash-accent">
            Advertiser space
          </p>
          <h1 className="mt-2 text-3xl font-extrabold">Campaigns</h1>
          <p className="mt-2 text-sm dash-muted">
            Manage and review simulated campaign activity.
          </p>
        </div>
        <Link
          href="/dashboard/campaigns/new"
          className="rounded-xl dash-primary px-4 py-3 text-sm font-bold text-white"
        >
          <Plus className="mr-1 inline" size={15} />
          Create campaign
        </Link>
      </div>
      {err && <p className="mt-5 text-sm dash-danger">{err}</p>}
      <div className="mt-7 space-y-3">
        {data.map((c) => (
          <div
            key={c.id}
            id={"campaign-" + c.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border dash-line dash-panel p-5"
          >
            <div>
              <h2 className="font-bold">{c.title}</h2>
              <p className="mt-1 text-sm dash-muted">
                {c.brand_name} · {c.category} · Ends{" "}
                {new Date(c.end_date).toLocaleDateString()} · ₹{c.reward} reward
              </p>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span>
                ₹{c.spent} / ₹{c.budget}
              </span>
              <span className="rounded-full dash-soft px-3 py-1.5 font-bold capitalize dash-accent">
                {c.status.replaceAll("_", " ")}
              </span>
              {["active", "approved"].includes(c.status) && (
                <button
                  onClick={async () => {
                    await request(`/advertiser/campaigns/${c.id}/pause`, {
                      method: "POST",
                    });
                    setData(
                      data.map((x) =>
                        x.id === c.id ? { ...x, status: "paused" } : x,
                      ),
                    );
                  }}
                  className="font-bold dash-muted"
                >
                  Pause
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {!data.length && !err && (
        <p className="mt-7 rounded-xl border border-dashed p-8 text-center text-sm dash-muted">
          No campaigns yet. Create one to submit it for review.
        </p>
      )}
    </>
  );
}

function Approvals() {
  const [rows, setRows] = useState<C[] | null>(null);
  const [error, setError] = useState("");
  const load = () => {
    request<C[]>("/admin/campaigns?status=pending_approval")
      .then(setRows)
      .catch((e) => setError(e.message));
  };
  useEffect(load, []);
  return (
    <Protected roles={["admin"]}>
      <p className="dash-kicker">Administration</p>
      <h1>Campaign approvals</h1>
      <div className="mt-7 space-y-3">
        {error ? (
          <p role="alert">{error}</p>
        ) : rows === null ? (
          <p>Loading campaigns…</p>
        ) : rows.length ? (
          rows.map((c) => <ReviewCard key={c.id} campaign={c} done={load} />)
        ) : (
          <p className="dash-panel p-7">
            No campaigns are waiting for approval.
          </p>
        )}
      </div>
    </Protected>
  );
}
