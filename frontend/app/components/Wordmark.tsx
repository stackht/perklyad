"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowUpRight,
  X,
  Wallet,
  ChartNoAxesColumnIncreasing,
  SlidersHorizontal,
  ShieldCheck,
  Coins,
  Users,
  Gauge,
  ChartLine,
  Telescope,
} from "lucide-react";
import "./story.css";

const benefits = [
  {
    title: "For customers",
    icon: Wallet,
    theme: "violet",
    items: [
      [SlidersHorizontal, "Set a minimum reward and a daily offer limit."],
      [ShieldCheck, "Approve brands individually. Revoke access anytime."],
      [Coins, "Track each qualifying reward in your wallet."],
    ],
  },
  {
    title: "For companies",
    icon: ChartNoAxesColumnIncreasing,
    theme: "coral",
    items: [
      [Users, "Reach people who chose to hear from your brand."],
      [Gauge, "Set a budget, dates and reward per action."],
      [
        ChartLine,
        "Compare eligible audiences, actions and spend. Pause anytime.",
      ],
    ],
  },
] as const;

function Benefits() {
  return (
    <div className="story-pair">
      {benefits.map(({ title, icon: Icon, theme, items }) => (
        <article key={title} className={"story-benefit " + theme}>
          <div className="story-emblem" aria-hidden="true">
            <Icon size={34} strokeWidth={1.7} />
          </div>
          <h3>{title}</h3>
          <ul>
            {items.map(([Symbol, copy]) => (
              <li key={copy}>
                <Symbol size={20} strokeWidth={1.7} aria-hidden="true" />
                <span>{copy}</span>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

function Story({ dismiss }: { dismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const card = dialog.current!;
    card.showModal();
    document.dispatchEvent(new Event("perkly:story"));
    return () => {
      card.close();
      document.dispatchEvent(new Event("perkly:story"));
    };
  }, []);
  return createPortal(
    <dialog
      ref={dialog}
      className="perkly-story"
      aria-labelledby="story-title"
      data-lenis-prevent=""
      onClose={(event) => {
        if (!event.currentTarget.open) dismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      <div className="story-panel">
        <button
          type="button"
          aria-label="Close about Perkly"
          className="story-dismiss"
          onClick={() => dialog.current?.close()}
        >
          <X size={21} />
        </button>
        <div
          className="story-content"
          tabIndex={0}
          role="region"
          aria-label="How Perkly works"
        >
          <div className="story-heading">
            <div className="story-art" aria-hidden="true">
              <div className="story-trails">
                <i />
                <i />
                <i />
              </div>
            </div>
            <h2 id="story-title">
              Why <span>Perkly?</span>
            </h2>
            <p>
              One coffee purchase can lead to months of unwanted promotions. You
              tune out, and the café spends money reaching people who’ve lost
              interest.
            </p>
            <p>
              With Perkly, you choose who can reach you. Brands reward you for
              actions you choose to take.
            </p>
          </div>
          <Benefits />
          <div className="story-example">
            <strong>One offer, two perspectives</strong>
            <p>
              You approve Gather Coffee and set a ₹10 minimum. Its ₹15 offer
              qualifies. Complete the action and your demo wallet gains ₹15. The
              café sees one engagement and ₹15 in reward spend.
            </p>
          </div>
          <div className="story-next">
            <h3>
              <Telescope size={21} aria-hidden="true" />
              What’s next
            </h3>
            <p>
              We plan to improve offer ranking and test opt-in WhatsApp
              delivery, subject to Meta’s approval. Each brand will still need
              your permission.
            </p>
          </div>
          <div className="story-end">
            <p>Delivery, rewards and payouts are simulated.</p>
            <Link href="/" onClick={() => dialog.current?.close()}>
              Perkly home <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}

export default function Wordmark() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="perkly-wordmark"
        aria-label="About Perkly"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      />
      {open && <Story dismiss={() => setOpen(false)} />}
    </>
  );
}
