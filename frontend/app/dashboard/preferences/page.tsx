"use client";
import { useEffect, useState } from "react";
import { request } from "@/lib/api";
import { Protected } from "../../auth";
type P = {
  categories: string[];
  minimum_reward: number;
  maximum_offers_per_day: number;
  quiet_start: string;
  quiet_end: string;
};
const choices = [
  "Fashion & Lifestyle",
  "Electronics",
  "Food & Restaurants",
  "Travel & Hotels",
  "Shopping & Groceries",
  "Entertainment",
  "Education",
  "Banking & Financial Offers",
  "Health & Wellness",
];
export default function Preferences() {
  const [p, setP] = useState<P>({
    categories: [],
    minimum_reward: 0,
    maximum_offers_per_day: 3,
    quiet_start: "22:00",
    quiet_end: "08:00",
  });
  const [msg, setMsg] = useState("");
  useEffect(() => {
    request<P>("/customer/preferences")
      .then(setP)
      .catch((e) => setMsg(e.message));
  }, []);
  function toggle(c: string) {
    setP((x) => ({
      ...x,
      categories: x.categories.includes(c)
        ? x.categories.filter((y) => y !== c)
        : [...x.categories, c],
    }));
  }
  async function save() {
    setMsg("");
    try {
      await request("/customer/preferences", {
        method: "PUT",
        body: JSON.stringify(p),
      });
      setMsg("Preferences saved.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not save preferences");
    }
  }
  return (
    <Protected roles={["customer"]}>
      <p className="text-[0.8125rem] font-extrabold uppercase tracking-widest dash-accent">
        Customer space
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
        Your preferences
      </h1>
      <p className="mt-2 text-sm dash-muted">
        Categories help match offers. They do not authorize a brand to contact
        you.
      </p>
      <section className="mt-7 rounded-2xl border dash-line dash-panel p-5 sm:p-7">
        <h2 className="font-extrabold">Categories you’re interested in</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {choices.map((c) => (
            <label
              key={c}
              className="flex cursor-pointer items-center gap-3 rounded-xl border dash-line px-3 py-3 text-sm"
            >
              <input
                type="checkbox"
                checked={p.categories.includes(c)}
                onChange={() => toggle(c)}
                className="accent-violet-500"
              />
              {c}
            </label>
          ))}
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-bold">
            Minimum reward (₹)
            <input
              type="number"
              min="0"
              step="1"
              value={p.minimum_reward}
              onChange={(e) =>
                setP({ ...p, minimum_reward: Number(e.target.value) })
              }
              className="mt-2 block w-full rounded-xl border dash-line px-4 py-3 text-sm"
            />
          </label>
          <label className="text-sm font-bold">
            Maximum offers per day
            <input
              type="number"
              min="1"
              max="20"
              value={p.maximum_offers_per_day}
              onChange={(e) =>
                setP({ ...p, maximum_offers_per_day: Number(e.target.value) })
              }
              className="mt-2 block w-full rounded-xl border dash-line px-4 py-3 text-sm"
            />
          </label>
          <label className="text-sm font-bold">
            Quiet hours start
            <input
              type="time"
              value={p.quiet_start}
              onChange={(e) => setP({ ...p, quiet_start: e.target.value })}
              className="mt-2 block w-full rounded-xl border dash-line px-4 py-3 text-sm"
            />
          </label>
          <label className="text-sm font-bold">
            Quiet hours end
            <input
              type="time"
              value={p.quiet_end}
              onChange={(e) => setP({ ...p, quiet_end: e.target.value })}
              className="mt-2 block w-full rounded-xl border dash-line px-4 py-3 text-sm"
            />
          </label>
        </div>
        {msg && <p className="mt-4 text-sm dash-accent">{msg}</p>}
        <button
          onClick={save}
          className="mt-5 rounded-xl dash-primary px-5 py-3 text-sm font-bold text-white"
        >
          Save preferences
        </button>
      </section>
    </Protected>
  );
}
