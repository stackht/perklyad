"use client";
import { useEffect, useState } from "react";
import { request } from "@/lib/api";
import { Protected } from "../../auth";
type U = {
  id: number;
  name: string;
  email: string;
  role: string;
  active: boolean;
  created_at: string;
};
export default function Users() {
  const [data, setData] = useState<U[]>([]);
  const [err, setErr] = useState("");
  const load = () => {
    void request<U[]>("/admin/users")
      .then(setData)
      .catch((e) => setErr(e.message));
  };
  useEffect(() => {
    load();
  }, []);
  async function toggle(u: U) {
    try {
      await request(`/admin/users/${u.id}/status`, {
        method: "POST",
        body: JSON.stringify({ active: !u.active }),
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
      <h1 className="mt-2 text-3xl font-extrabold">Users</h1>
      <p className="mt-2 text-sm dash-muted">
        Demo customer and advertiser accounts.
      </p>
      {err && <p className="mt-4 text-sm dash-danger">{err}</p>}
      <div className="mt-6 space-y-2">
        {data.map((u) => (
          <div
            key={u.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border dash-line dash-panel p-4"
          >
            <div>
              <p className="text-sm font-bold">
                {u.name}{" "}
                <span className="ml-2 text-[0.8125rem] uppercase dash-muted">
                  {u.role}
                </span>
              </p>
              <p className="mt-1 text-sm dash-muted">{u.email}</p>
            </div>
            <button
              onClick={() => toggle(u)}
              className="rounded-lg border px-3 py-2 text-sm font-bold"
            >
              {u.active ? "Suspend" : "Reactivate"}
            </button>
          </div>
        ))}
      </div>
    </Protected>
  );
}
