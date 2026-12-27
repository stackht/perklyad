"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import "./story.css";

const chapters = [
  [
    "The problem",
    "Buying a coffee tells a café what you bought once. It tells them very little about whether you want a promotion every morning. You end up muting messages, and the café keeps spending money without knowing who’s interested.",
  ],
  [
    "How Perkly works",
    "You choose the topics you care about, then give each brand permission separately. Perkly checks those choices against active campaigns, your minimum reward and your daily limit before showing you an offer.",
  ],
  [
    "For customers",
    "Say you choose Food & Restaurants and set a ₹10 minimum. Approve Gather Coffee and its ₹15 sample offer can appear. Complete the qualifying action and you’ll see ₹15 in your demo wallet. You can revoke permission immediately and still see offers from other brands you approve.",
  ],
  [
    "For companies",
    "Gather Coffee can set a campaign budget, choose dates and specify the reward for each qualifying action. The dashboard shows how many people are eligible, how many actions they took and how much of the budget went to rewards. The café can pause the campaign and compare results before spending more.",
  ],
  [
    "What’s next",
    "We plan to improve how offers are ranked within your choices and test opt-in WhatsApp delivery, subject to Meta’s approval. We’ll keep brand permission as a requirement even as matching improves.",
  ],
];

function Story({ dismiss }: { dismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const card = dialog.current!;
    card.showModal();
    return () => card.close();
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
      <div className="story-content">
        <div className="story-heading">
          <button
            type="button"
            aria-label="Close about Perkly"
            className="story-dismiss"
            onClick={() => dialog.current?.close()}
          >
            <X size={21} />
          </button>
          <h2 id="story-title">Why Perkly?</h2>
        </div>
        <p className="story-note">
          Perkly lets you decide which brands can reach you and lets companies
          reward people who choose to engage.
        </p>
        <ol>
          {chapters.map(([title, copy], index) => (
            <li key={title}>
              <span aria-hidden="true">0{index + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="story-note">
          This demo simulates delivery, rewards and payouts. No messages are
          sent or money transferred.
        </p>
        <Link href="/" onClick={() => dialog.current?.close()}>
          Perkly home <ArrowUpRight size={17} />
        </Link>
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
