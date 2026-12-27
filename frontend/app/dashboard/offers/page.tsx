"use client";
import { useEffect, useState } from "react";
import { request } from "@/lib/api";
import { Protected } from "../../auth";
import { ArrowRight } from "lucide-react";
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
export default function Offers() {
  const [data, setData] = useState<C[]>([]);
  const [err, setErr] = useState("");
  const load = () => {
    void request<C[]>("/campaigns/eligible")
      .then(setData)
      .catch((e) => setErr(e.message));
  };
  useEffect(() => {
    load();
  }, []);
  async function act(c: C) {
    try {
      const r = await request<{ message: string }>(
        `/campaigns/${c.id}/engage`,
        {
          method: "POST",
          body: JSON.stringify({
            event_id: crypto.randomUUID(),
            event_type: "verified_engagement",
          }),
        },
      );
      alert(r.message);
      load();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed");
    }
  }
  return (
    <Protected roles={["customer"]}>
      <p className="text-[0.8125rem] font-extrabold uppercase tracking-widest dash-accent">
        Customer space
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
        Offers for you
      </h1>
      <p className="mt-2 text-sm dash-muted">
        Eligible offers based on your brand permissions and categories.
      </p>
      {err && (
        <p className="mt-5 rounded-xl dash-error p-3 text-sm dash-danger">
          {err}
        </p>
      )}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.map((c) => (
          <article
            key={c.id}
            className="rounded-2xl border dash-line dash-panel p-5"
          >
            <div className="flex justify-between">
              <span className="rounded-lg dash-soft px-3 py-2 text-sm font-bold dash-accent">
                {c.brand_name}
              </span>
              <span className="text-sm font-extrabold dash-accent">
                +₹{c.reward}
              </span>
            </div>
            <p className="mt-5 text-[0.8125rem] font-bold uppercase tracking-widest dash-muted">
              {c.category} · sponsored demo
            </p>
            <h2 className="mt-2 font-extrabold">{c.title}</h2>
            <p className="mt-2 text-sm leading-6 dash-muted">
              A sample campaign with a simulated interaction. No message has
              been sent.
            </p>
            <p className="mt-3 text-sm dash-muted">
              Ends {new Date(c.end_date).toLocaleDateString()}
            </p>
            <button
              onClick={() => act(c)}
              className="mt-5 w-full rounded-xl dash-primary py-3 text-sm font-bold text-white"
            >
              View offer · simulate qualifying action{" "}
              <ArrowRight className="ml-1 inline" size={13} />
            </button>
          </article>
        ))}
      </div>
      {!data.length && !err && (
        <p className="mt-7 rounded-2xl border border-dashed dash-line dash-panel p-8 text-center text-sm dash-muted">
          No eligible offers. Check that you selected a category and approved a
          matching demo brand.
        </p>
      )}
    </Protected>
  );
}
