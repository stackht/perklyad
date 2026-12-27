"use client";
import { useEffect, useState } from "react";
import { request } from "@/lib/api";
import { Protected } from "../../auth";
import { Check, Shield, ShieldOff } from "lucide-react";
type Brand = {
  id: number;
  name: string;
  category: string;
  description: string;
  approved: boolean;
};
export default function Brands() {
  const [data, setData] = useState<Brand[]>([]);
  const [err, setErr] = useState("");
  const load = () => {
    void request<Brand[]>("/customer/brands")
      .then(setData)
      .catch((e) => setErr(e.message));
  };
  useEffect(() => {
    load();
  }, []);
  async function toggle(b: Brand) {
    setErr("");
    try {
      await request(`/customer/brands/${b.id}/permission`, {
        method: "PUT",
        body: JSON.stringify({ approved: !b.approved }),
      });
      load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not update permission");
    }
  }
  return (
    <Protected roles={["customer"]}>
      <p className="text-[0.8125rem] font-extrabold uppercase tracking-widest dash-accent">
        Your choices
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
        Brands & consent
      </h1>
      <p className="mt-2 text-sm dash-muted">
        Approve each demo brand individually. Revoke access at any time.
      </p>
      {err && (
        <p className="mt-4 rounded-xl dash-error p-3 text-sm dash-danger">
          {err}
        </p>
      )}
      <div className="mt-7 space-y-3">
        {data.map((b) => (
          <article
            key={b.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border dash-line dash-panel p-5"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl dash-soft font-extrabold dash-accent">
                {b.name[0]}
              </span>
              <div>
                <h2 className="font-bold">
                  {b.name}{" "}
                  <span className="ml-1 text-[0.8125rem] font-semibold dash-muted">
                    DEMO BRAND
                  </span>
                </h2>
                <p className="mt-1 text-sm dash-muted">
                  {b.category} · {b.description}
                </p>
              </div>
            </div>
            <button
              onClick={() => toggle(b)}
              className={`rounded-xl px-4 py-2.5 text-sm font-bold ${b.approved ? "border dash-line dash-muted" : "dash-primary text-white"}`}
            >
              {b.approved ? (
                <>
                  <ShieldOff className="mr-1 inline" size={14} />
                  Revoke permission
                </>
              ) : (
                <>
                  <Shield className="mr-1 inline" size={14} />
                  Approve brand
                </>
              )}
            </button>
          </article>
        ))}
      </div>
      <div className="mt-6 rounded-xl dash-soft p-4 text-sm dash-muted">
        <Check className="mr-2 inline dash-accent" size={16} />
        Revoking a brand immediately removes its campaigns from offer
        eligibility.
      </div>
    </Protected>
  );
}
