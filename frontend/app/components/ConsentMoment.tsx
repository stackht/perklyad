"use client";
import Sculpture from "../components/Sculpture";
import { useState } from "react";
import { Check, Heart, ShieldCheck } from "lucide-react";
export default function ConsentMoment() {
  const [approved, setApproved] = useState(false);
  return (
    <div className="consent-stage relative min-h-[430px] overflow-hidden rounded-[18px] border border-[#524877] p-6 sm:p-9">
      <div className="consent-light" />
      <Sculpture name="shield" />
      <div className="absolute left-0 top-6 text-[0.8125rem] tracking-wide text-[#bcb7d9]">
        YOUR PERMISSIONS / 01
      </div>
      <div className="absolute right-0 top-6 rounded-full border border-[#524877] px-2.5 py-1 text-xs text-[#bcb7d9]">
        INTERACTIVE DEMO
      </div>
      <div className="consent-brand absolute left-1/2 top-1/2 flex w-[min(84%,360px)] -translate-x-1/2 -translate-y-1/2 items-center gap-4 rounded-[15px] border border-[#524877] bg-[#14122a]/90 p-4 shadow-2xl backdrop-blur-xl sm:p-5">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#eadfff] text-[#5432ae]">
          <span className="text-xl font-semibold">S</span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold text-[#e9eee7]">
            Sunday Supply
          </p>
          <p className="mt-1 text-sm text-[#bcb7d9]">
            Style · Sample demo brand
          </p>
        </div>
        <button
          aria-label={
            approved
              ? "Revoke Sunday Supply permission"
              : "Approve Sunday Supply"
          }
          aria-pressed={approved}
          onClick={() => setApproved((v) => !v)}
          className={`relative h-7 w-12 rounded-full border transition-colors ${approved ? "border-[#bcaaff] bg-[#7444ed]" : "border-[#5b655c] bg-[#252c26]"}`}
        >
          <span
            className={`absolute left-0 top-[3px] h-[18px] w-[18px] rounded-full bg-[#edf3e9] shadow transition-transform ${approved ? "translate-x-[24px]" : "translate-x-[3px]"}`}
          />
        </button>
      </div>
      <div className="absolute bottom-7 left-6 right-6 flex items-end justify-between gap-2">
        <div className="max-w-[260px]">
          <div className="flex items-center gap-2 text-sm font-medium text-[#c5d3c2]">
            <ShieldCheck size={14} />
            {approved ? "Permission approved" : "Permission is yours to give"}
          </div>
          <p className="mt-2 text-[0.8125rem] leading-5 text-[#bcb7d9]">
            {approved
              ? "You can revoke this brand whenever you want."
              : "Categories never approve a brand for you."}
          </p>
        </div>
        <span className="flex items-center gap-1.5 whitespace-nowrap text-xs tracking-wider text-[#bcb7d9]">
          <Heart size={12} /> YOUR CALL
        </span>
      </div>
    </div>
  );
}
