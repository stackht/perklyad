"use client";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { request } from "@/lib/api";
import { Protected } from "../../../auth";
type B = { id: number; name: string; category: string };
export default function NewCampaign() {
  const router = useRouter();
  const [brands, setBrands] = useState<B[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    brand_id: "",
    category: "",
    message: "",
    start_date: new Date().toISOString().slice(0, 10),
    end_date: "",
    target_category: "",
    reward: "10",
    budget: "1000",
    cost_per_engagement: "20",
    landing_url: "",
    objective: "Engagement",
  });
  useEffect(() => {
    request<B[]>("/advertiser/brands")
      .then((x) => {
        setBrands(x);
        if (x[0])
          setForm((f) => ({
            ...f,
            brand_id: String(x[0].id),
            category: x[0].category,
          }));
      })
      .catch((e) => setError(e.message));
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await request("/advertiser/campaigns", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          brand_id: Number(form.brand_id),
          reward: Number(form.reward),
          budget: Number(form.budget),
          cost_per_engagement: Number(form.cost_per_engagement),
          target_category: form.target_category || form.category,
        }),
      });
      router.push("/dashboard/campaigns");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not submit campaign");
    } finally {
      setBusy(false);
    }
  }
  const field = (
    key: keyof typeof form,
    label: string,
    type = "text",
    required = true,
  ) => (
    <label className="block text-sm font-bold">
      {label}
      <input
        required={required}
        type={type}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="mt-2 block w-full rounded-xl border dash-line px-4 py-3 text-sm font-normal outline-none "
      />
    </label>
  );
  return (
    <Protected roles={["advertiser"]}>
      <p className="text-[0.8125rem] font-extrabold uppercase tracking-widest dash-accent">
        Advertiser space
      </p>
      <h1 className="mt-2 text-3xl font-extrabold">Create a campaign</h1>
      <p className="mt-2 text-sm dash-muted">
        New campaigns are submitted for admin approval.
      </p>
      {error && (
        <p className="mt-4 rounded-xl dash-error p-3 text-sm dash-danger">
          {error}
        </p>
      )}
      <form
        onSubmit={submit}
        className="mt-6 rounded-2xl border dash-line dash-panel p-5 sm:p-7"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {field("title", "Campaign name")}
          {field("objective", "Objective")}
          <label className="block text-sm font-bold">
            Brand
            <select
              required
              value={form.brand_id}
              onChange={(e) => {
                const b = brands.find((x) => x.id === Number(e.target.value));
                setForm({
                  ...form,
                  brand_id: e.target.value,
                  category: b?.category ?? form.category,
                });
              }}
              className="mt-2 block w-full rounded-xl border dash-line px-4 py-3 text-sm"
            >
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} · {b.category}
                </option>
              ))}
            </select>
          </label>
          {field("category", "Category")}
          <label className="block text-sm font-bold sm:col-span-2">
            Description
            <textarea
              required
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={3}
              className="mt-2 block w-full rounded-xl border dash-line px-4 py-3 text-sm font-normal"
            />
          </label>
          <label className="block text-sm font-bold sm:col-span-2">
            Promotional message
            <textarea
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              rows={2}
              className="mt-2 block w-full rounded-xl border dash-line px-4 py-3 text-sm font-normal"
            />
          </label>
          {field("start_date", "Start date", "date")}
          {field("end_date", "End date", "date")}
          {field("target_category", "Target category", "text", false)}
          {field("reward", "Customer reward (₹)", "number")}
          {field("budget", "Campaign budget (₹)", "number")}
          {field(
            "cost_per_engagement",
            "Cost per qualifying engagement (₹)",
            "number",
          )}
          {field("landing_url", "Tracked landing page URL", "url", false)}
        </div>
        <p className="mt-5 text-sm dash-muted">
          Delivery and metrics are simulated. No WhatsApp messages are sent.
        </p>
        <button
          disabled={busy || !brands.length}
          className="mt-5 rounded-xl dash-primary px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
        >
          {busy ? "Submitting…" : "Submit for approval"}
        </button>
      </form>
    </Protected>
  );
}
