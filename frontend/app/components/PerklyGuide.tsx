"use client";
import "@/lib/disableOpenUIInspect";
import { useMemo, useState } from "react";
import {
  createLibrary,
  defineComponent,
  Renderer,
} from "@openuidev/react-lang";
import { z } from "zod";
import {
  ArrowRight,
  Compass,
  Heart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
const GuideChoice = defineComponent({
  name: "GuideChoice",
  description: "Show one safe Perkly navigation suggestion",
  props: z.object({
    title: z.string().describe("A short action title"),
    detail: z.string().describe("One sentence explaining the action"),
    destination: z
      .enum(["offers", "brands", "preferences", "wallet"])
      .describe("One allowed Perkly page"),
  }),
  component: ({ props }) => {
    const href: Record<string, string> = {
      offers: "/dashboard/offers",
      brands: "/dashboard/brands",
      preferences: "/dashboard/preferences",
      wallet: "/dashboard/wallet",
    };
    return (
      <Link
        href={href[props.destination]}
        className="mt-3 flex items-center justify-between border-t dash-line py-3 text-left"
      >
        <span>
          <b className="block text-sm font-semibold text-white">
            {props.title}
          </b>
          <small className="mt-1 block text-[0.8125rem] dash-muted">
            {props.detail}
          </small>
        </span>
        <ArrowRight size={15} className="dash-accent" />
      </Link>
    );
  },
});
const guideLibrary = createLibrary({
  components: [GuideChoice],
  root: "GuideChoice",
});
const answers: Record<string, string> = {
  offers:
    'root = GuideChoice("Explore eligible offers", "See sponsored offers matched to your approved brands and interests.", "offers")',
  brands:
    'root = GuideChoice("Review brand permissions", "Approve or revoke individual demo brands at any time.", "brands")',
  preferences:
    'root = GuideChoice("Set your preferences", "Choose categories, reward minimums, frequency and quiet hours.", "preferences")',
  wallet:
    'root = GuideChoice("Open your rewards wallet", "See simulated earnings and submit a simulated payout request.", "wallet")',
};
export default function PerklyGuide() {
  const [choice, setChoice] = useState("offers");
  const response = useMemo(() => answers[choice], [choice]);
  return (
    <section className="dash-guide mt-12 border-t dash-line pt-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex gap-3">
          <span className="mt-0.5 dash-accent">
            <Sparkles size={17} />
          </span>
          <div>
            <h2 className="text-[14px] font-semibold">Perkly guide</h2>
            <p className="mt-1 max-w-lg text-sm leading-5 dash-muted">
              A small guided shortcut, using Perkly’s approved navigation
              actions.
            </p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 text-[0.8125rem] dash-muted">
          <ShieldCheck size={12} /> Guided UI · no AI decisions
        </span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {[
          ["offers", "Find an offer", Compass],
          ["brands", "Manage brands", Heart],
          ["preferences", "Set preferences", ShieldCheck],
          ["wallet", "Check rewards", Sparkles],
        ].map(([id, label, Icon]) => (
          <button
            key={String(id)}
            onClick={() => setChoice(String(id))}
            className={`flex items-center gap-2 rounded-full border px-3 py-2 text-[0.8125rem] font-medium transition-colors ${choice === id ? "dash-line dash-soft dash-accent" : "dash-line dash-muted dash-hover"}`}
          >
            <Icon size={13} />
            {String(label)}
          </button>
        ))}
      </div>
      <div className="mt-3 max-w-[600px] rounded-[12px] border dash-line dash-soft px-4">
        <Renderer
          response={response}
          library={guideLibrary}
          onError={() => {}}
        />
      </div>
    </section>
  );
}
