"use client";
import { useEffect, useState } from "react";
import { request } from "@/lib/api";
import { Protected } from "../../auth";
type A = {
  id: number;
  name: string;
  email: string;
  role: string;
  active: boolean;
  approved: boolean;
};
export default function Advertisers() {
  const [data, setData] = useState<A[]>([]);
  const [err, setErr] = useState("");
  const load = () => {
    void request<A[]>("/admin/advertisers")
      .then(setData)
      .catch((e) => setErr(e.message));
  };
  useEffect(() => {
    load();
  }, []);
  async function act(a: A, approved: boolean) {
    try {
      await request(`/admin/advertisers/${a.id}/review`, {
        method: "POST",
        body: JSON.stringify({ approved }),
      });
      load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not update");
    }
  }
  return (
    <Protected roles={["admin"]}>
      <p className="text-[0.8125rem] font-extrabold uppercase tracking-widest dash-accent">
        Administration
      </p>
      <h1 className="mt-2 text-3xl font-extrabold">Advertisers</h1>
      <p className="mt-2 text-sm dash-muted">
        Review advertiser registration and campaign eligibility.
      </p>
      {err && <p className="mt-4 text-sm dash-danger">{err}</p>}
      <div className="mt-6 space-y-2">
        {data.map((a) => (
          <div
            key={a.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border dash-line dash-panel p-4"
          >
            <div>
              <p className="text-sm font-bold">
                {a.name}{" "}
                <span className="ml-2 text-[0.8125rem] uppercase dash-muted">
                  {a.approved ? "approved" : "pending approval"}
                </span>
              </p>
              <p className="mt-1 text-sm dash-muted">{a.email}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => act(a, true)}
                className="rounded-lg dash-primary px-3 py-2 text-sm font-bold text-white"
              >
                Approve
              </button>
              <button
                onClick={() => act(a, false)}
                className="rounded-lg border px-3 py-2 text-sm font-bold"
              >
                Suspend
              </button>
            </div>
          </div>
        ))}
      </div>
    </Protected>
  );
}
