"use client";
import AdminCampaign from "./ReviewCard";
import OrbitArt from "./OrbitArt";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "../auth";
import { request } from "@/lib/api";
import {
  ArrowRight,
  IndianRupee,
  MousePointerClick,
  Users,
  Plus,
  ShieldCheck,
  Clock3,
} from "lucide-react";
import PerklyGuide from "../components/PerklyGuide";
type Summary = {
  balance: number;
  pending: number;
  lifetime: number;
  interactions: number;
  offers: number;
  campaigns: number;
  active_campaigns: number;
  budget: number;
  spend: number;
  audience: number;
  engagements: number;
  conversions: number;
  pending_campaigns: number;
  customers: number;
  advertisers: number;
  brands: number;
  rewards: number;
};
type Campaign = {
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
export default function Dashboard() {
  const { user } = useAuth();
  if (user?.role === "admin") return <Admin />;
  if (user?.role === "advertiser") return <Advertiser />;
  return <Customer />;
}
function Heading({
  title,
  sub,
  action,
}: {
  title: string;
  sub: string;
  action?: React.ReactNode;
}) {
  const { user } = useAuth();
  return (
    <header className="dash-hero">
      <OrbitArt />
      <div>
        <p className="dash-kicker">{user?.role} overview</p>
        <h1>{title}</h1>
        <p>{sub}</p>
        {action}
      </div>
    </header>
  );
}
function Stat({
  label,
  value,
  icon,
  detail,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  detail: string;
}) {
  return (
    <div className="dash-stat">
      <div>
        <span>{icon}</span>
        {label}
      </div>
      <strong>{value}</strong>
      <p>{detail}</p>
    </div>
  );
}
function Customer() {
  const { user } = useAuth();
  const [data, setData] = useState<Summary | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [err, setErr] = useState("");
  useEffect(() => {
    Promise.all([
      request<Summary>("/customer/summary"),
      request<Campaign[]>("/campaigns/eligible"),
    ])
      .then(([s, c]) => {
        setData(s);
        setCampaigns(c.slice(0, 3));
      })
      .catch((e) => setErr(e.message));
  }, []);
  return (
    <>
      <Heading
        title={`Welcome back, ${user?.name?.split(" ")[0] ?? "there"}.`}
        sub="Here’s what’s happening with your offers and rewards."
        action={
          <Link
            href="/dashboard/offers"
            className="rounded-lg dash-primary px-4 py-3 text-sm font-semibold text-white "
          >
            Browse offers <ArrowRight className="ml-2 inline" size={15} />
          </Link>
        }
      />
      {err && <ErrorBox text={err} />}
      <div className="dash-metrics">
        <Stat
          label="Available balance"
          value={`₹${data?.balance ?? "—"}`}
          icon={<IndianRupee size={15} />}
          detail={`₹${data?.pending ?? 0} pending`}
        />
        <Stat
          label="Lifetime earned"
          value={`₹${data?.lifetime ?? "—"}`}
          icon={<IndianRupee size={15} />}
          detail="Simulated reward ledger"
        />
        <Stat
          label="Verified interactions"
          value={data?.interactions ?? "—"}
          icon={<MousePointerClick size={15} />}
          detail="Qualifying demo actions"
        />
        <Stat
          label="Offers available"
          value={data?.offers ?? "—"}
          icon={<ShieldCheck size={15} />}
          detail="Matched to your choices"
        />
      </div>
      <SectionTitle title="Selected for you" link="/dashboard/offers" />
      {campaigns.length ? (
        <div className="dash-offers">
          {campaigns.map((c) => (
            <Offer
              key={c.id}
              c={c}
              onDone={() => {
                request<Summary>("/customer/summary").then(setData);
                request<Campaign[]>("/campaigns/eligible").then(setCampaigns);
              }}
            />
          ))}
        </div>
      ) : (
        <Empty
          text="No matching offers right now. Your permissions and interests determine what appears here."
          link="/dashboard/brands"
          label="Review your brand choices"
        />
      )}
      <div className="dash-consent mt-10 flex flex-wrap items-start justify-between gap-5 border-t dash-line pt-5">
        <div>
          <h2 className="text-sm font-semibold">
            Your choices shape your feed
          </h2>
          <p className="mt-1 text-sm dash-muted">
            Every offer needs both your category interest and brand permission.
          </p>
        </div>
        <Link
          href="/dashboard/brands"
          className="text-sm font-semibold dash-accent"
        >
          Manage permissions <ArrowRight className="ml-1 inline" size={14} />
        </Link>
      </div>
      <PerklyGuide />
    </>
  );
}
function Advertiser() {
  const [data, setData] = useState<Summary | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  useEffect(() => {
    request<Summary>("/advertiser/summary")
      .then(setData)
      .catch(() => {});
    request<Campaign[]>("/advertiser/campaigns")
      .then(setCampaigns)
      .catch(() => {});
  }, []);
  return (
    <>
      <Heading
        title="Campaign overview"
        sub="Track budget and qualifying activity across your campaigns."
        action={
          <Link
            href="/dashboard/campaigns/new"
            className="rounded-lg dash-primary px-4 py-3 text-sm font-semibold text-white"
          >
            <Plus className="mr-1 inline" size={15} />
            New campaign
          </Link>
        }
      />
      <div className="dash-metrics">
        <Stat
          label="Campaigns"
          value={data?.campaigns ?? "—"}
          icon={<MousePointerClick size={15} />}
          detail="Across all statuses"
        />
        <Stat
          label="Active"
          value={data?.active_campaigns ?? "—"}
          icon={<ShieldCheck size={15} />}
          detail="Approved and in schedule"
        />
        <Stat
          label="Simulated spend"
          value={`₹${data?.spend ?? "—"}`}
          icon={<IndianRupee size={15} />}
          detail={`of ₹${data?.budget ?? 0} budget`}
        />
        <Stat
          label="Qualifying actions"
          value={data?.engagements ?? "—"}
          icon={<Users size={15} />}
          detail="Demo events only"
        />
      </div>
      <SectionTitle title="Your campaigns" link="/dashboard/campaigns" />
      {campaigns.length ? (
        <div className="space-y-2">
          {campaigns.slice(0, 6).map((c) => (
            <CampaignRow key={c.id} c={c} />
          ))}
        </div>
      ) : (
        <Empty
          text="Create a campaign to submit it for admin approval."
          link="/dashboard/campaigns/new"
          label="Create a campaign"
        />
      )}
    </>
  );
}
function Admin() {
  const [data, setData] = useState<Summary | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const load = () => {
    request<Summary>("/admin/summary")
      .then(setData)
      .catch(() => {});
    request<Campaign[]>("/admin/campaigns?status=pending_approval")
      .then(setCampaigns)
      .catch(() => {});
  };
  useEffect(load, []);
  return (
    <>
      <Heading
        title="Platform overview"
        sub="A clear view of people, campaigns, and simulated activity."
      />
      <div className="dash-metrics">
        <Stat
          label="Customers"
          value={data?.customers ?? "—"}
          icon={<Users size={15} />}
          detail="Registered accounts"
        />
        <Stat
          label="Advertisers"
          value={data?.advertisers ?? "—"}
          icon={<Users size={15} />}
          detail="Registered accounts"
        />
        <Stat
          label="Active campaigns"
          value={data?.active_campaigns ?? "—"}
          icon={<MousePointerClick size={15} />}
          detail={`${data?.pending_campaigns ?? 0} awaiting review`}
        />
        <Stat
          label="Rewards issued"
          value={`₹${data?.rewards ?? "—"}`}
          icon={<IndianRupee size={15} />}
          detail="Simulated ledger"
        />
      </div>
      <SectionTitle
        title="Campaigns awaiting review"
        link="/dashboard/campaigns"
      />
      {campaigns.length ? (
        <div className="space-y-2">
          {campaigns.map((c) => (
            <AdminCampaign key={c.id} campaign={c} done={load} />
          ))}
        </div>
      ) : (
        <Empty text="No campaigns are waiting for approval." />
      )}
    </>
  );
}
function SectionTitle({ title, link }: { title: string; link?: string }) {
  return (
    <div className="dash-section mb-4 mt-10 flex items-center justify-between">
      <h2 className="text-[17px] font-semibold tracking-[-.02em]">{title}</h2>
      {link && (
        <Link href={link} className="text-sm font-semibold dash-accent">
          View all <ArrowRight className="ml-1 inline" size={13} />
        </Link>
      )}
    </div>
  );
}
function Offer({ c, onDone }: { c: Campaign; onDone: () => void }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function engage() {
    setBusy(true);
    try {
      const r = await request<{ reward: number; message: string }>(
        `/campaigns/${c.id}/engage`,
        {
          method: "POST",
          body: JSON.stringify({
            event_id: crypto.randomUUID(),
            event_type: "verified_engagement",
          }),
        },
      );
      setMessage(r.message);
      onDone();
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Could not record interaction",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className="dash-offer dash-panel">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium dash-muted">
            {c.brand_name} <span className="px-1 dash-muted">/</span>{" "}
            {c.category}
          </p>
          <h3 className="mt-3 text-[16px] font-semibold tracking-[-.02em]">
            {c.title}
          </h3>
          <p className="mt-2 max-w-[310px] text-sm leading-5 dash-muted">
            A sample sponsored offer. Interaction and reward are simulated.
          </p>
        </div>
        <p className="shrink-0 text-[15px] font-semibold dash-accent">
          ₹{c.reward}
        </p>
      </div>
      <button
        disabled={busy || !!message}
        onClick={engage}
        className="mt-4 rounded-lg dash-soft px-3.5 py-2.5 text-sm font-semibold dash-accent  disabled:opacity-70"
      >
        {busy ? "Recording action…" : message || "Open sample offer"}
      </button>
    </article>
  );
}
function CampaignRow({ c }: { c: Campaign }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border dash-line dash-panel p-4">
      <div>
        <p className="font-bold">{c.title}</p>
        <p className="mt-1 text-sm dash-muted">
          {c.brand_name} · {c.category}
        </p>
      </div>
      <div className="flex items-center gap-5 text-sm">
        <span>
          ₹{c.spent} / ₹{c.budget}
        </span>
        <span className="rounded-full dash-soft px-3 py-1.5 font-bold capitalize dash-accent">
          {c.status.replaceAll("_", " ")}
        </span>
        <Link
          href={"/dashboard/campaigns#campaign-" + c.id}
          className="font-bold dash-accent"
        >
          Details
        </Link>
      </div>
    </div>
  );
}
function Empty({
  text,
  link,
  label,
}: {
  text: string;
  link?: string;
  label?: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed dash-line dash-panel p-8 text-center">
      <Clock3 className="mx-auto dash-muted" size={23} />
      <p className="mx-auto mt-3 max-w-md text-sm dash-muted">{text}</p>
      {link && (
        <Link
          href={link}
          className="mt-4 inline-block text-sm font-bold dash-accent"
        >
          {label}
        </Link>
      )}
    </div>
  );
}
function ErrorBox({ text }: { text: string }) {
  return (
    <p className="mb-4 rounded-xl dash-error p-3 text-sm dash-danger">{text}</p>
  );
}
