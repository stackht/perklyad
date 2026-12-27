import Wordmark from "./components/Wordmark";
import OfferRail from "./components/OfferRail";
import "./chapters.css";
import Sculpture from "./components/Sculpture";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import Experience from "./components/Experience";
import LenisProvider from "./components/LenisProvider";
import ConsentMoment from "./components/ConsentMoment";

const steps = [
  {
    n: "01",
    title: "Choose your interests",
    body: "Start with the subjects you actually care about. Your categories shape discovery, never permission.",
  },
  {
    n: "02",
    title: "Choose each brand",
    body: "Say yes to individual brands. Change your mind later and that permission ends.",
  },
  {
    n: "03",
    title: "Find a good offer",
    body: "Browse useful sponsored offers. Qualifying actions add simulated rewards to your wallet.",
  },
];
const interests = [
  "Style",
  "Good food",
  "Travel",
  "Everyday tech",
  "Wellness",
  "Things to do",
];
const offers = [
  [
    "S",
    "Sunday Supply",
    "A softer start to your Sunday",
    "STYLE",
    "₹25",
    "#7C5CFF",
  ],
  [
    "G",
    "Gather Coffee",
    "Make room for a slower morning",
    "FOOD & DRINK",
    "₹15",
    "#FF7A66",
  ],
  [
    "T",
    "Trail & Tide",
    "A little further from the usual",
    "TRAVEL",
    "₹40",
    "#8DABCA",
  ],
  [
    "B",
    "Brightside Audio",
    "Soundtrack the in-between",
    "EVERYDAY TECH",
    "₹30",
    "#B69BDD",
  ],
];
export default function Home() {
  return (
    <Experience>
      {/* The native file server returns this document for every deep link.
          Normalize the URL before Next hydrates its home route tree. */}
      <script
        dangerouslySetInnerHTML={{
          __html:
            'if(location.hostname==="localhost" && window.Capacitor?.isNativePlatform?.() && location.pathname!=="/"){window.perklyResume=location.pathname;history.replaceState(null,"","/")}',
        }}
      />
      <LenisProvider />
      <main className="landing-dark min-h-screen overflow-x-clip">
        <header className="page-edge landing-nav relative z-20 flex items-center justify-between py-5">
          <Wordmark />
          <nav className="hidden items-center gap-5 lg:gap-8 text-[0.9375rem] text-[#C3BFDF] md:flex">
            <a className="quiet-link" href="#how">
              The idea
            </a>
            <a className="quiet-link" href="#choice">
              Your choice
            </a>
            <a className="quiet-link" href="#brands">
              For brands
            </a>
          </nav>
          <div className="flex items-center gap-5">
            <Link
              href="/login"
              className="quiet-link hidden text-[0.9375rem] sm:block"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded-full border border-[#7C5CFF]/50 px-4 py-2.5 text-sm font-semibold text-[#F4F3FF] transition-colors hover:bg-[#7C5CFF]"
            >
              Get started <ArrowUpRight className="ml-1 inline" size={13} />
            </Link>
          </div>
        </header>
        <section className="page-edge hero-stage relative flex min-h-[calc(100svh-70px)] flex-col items-center justify-center pb-10 pt-7 text-center">
          <div className="hero-wash" />
          <p className="hero-line relative z-10 text-[0.8125rem] font-medium tracking-[.11em] text-[#C3BFDF]">
            A LITTLE MORE RELEVANT. A LITTLE MORE REWARDING.
          </p>
          <h1 className="display-type hero-title relative z-10 mt-5 text-[clamp(2.5rem,7vw,6.5rem)] font-semibold leading-[.94] text-[#F4F3FF]">
            <span className="hero-line inline-block">Your attention,</span>
            <br />
            <span className="hero-line hero-title-accent inline-block">
              returned.
            </span>
          </h1>
          <p className="hero-copy relative z-10 mt-5 max-w-[450px] text-[1.05rem] leading-[1.6] text-[#C3BFDF]">
            Choose the brands you want to hear from, discover offers picked for
            you, and earn simulated rewards for qualifying interactions.
          </p>
          <div className="hero-copy relative z-10 mt-5 flex flex-wrap items-center justify-center gap-5">
            <Link
              href="/register"
              className="main-cta rounded-full bg-[#7C5CFF] px-5 py-3 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-[#9278ff]"
            >
              Choose your Perkly{" "}
              <ArrowRight className="ml-2 inline" size={14} />
            </Link>
            <a
              href="#how"
              className="text-[0.9375rem] text-[#C3BFDF] transition-colors hover:text-white"
            >
              Discover the idea <ArrowDown className="ml-1 inline" size={13} />
            </a>
          </div>
          <div className="hero-art" aria-hidden="true" />
        </section>
        <div className="soft-rule" />
        <section id="how" className="page-edge py-[120px] max-sm:py-[72px]">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-8">
            <div>
              <p className="text-sm text-[#FF7A66]">A simple exchange</p>
              <h2 className="display-type mt-4 text-4xl font-medium leading-[1.04] sm:text-6xl">
                Attention goes
                <br />
                both ways.
              </h2>
            </div>
            <Sculpture name="compass" />
            <p className="max-w-[310px] text-[1.05rem] leading-[1.6] text-[#C3BFDF]">
              You choose what you’re open to. Brands show up only when you’ve
              said yes.
            </p>
          </div>
          <div className="grid gap-0 border-t border-[#36334f] md:grid-cols-3">
            {steps.map((s) => (
              <article
                key={s.n}
                className="step-item border-b border-[#36334f] py-6 md:border-b-0 md:py-7 md:pr-8"
              >
                <span className="text-[0.8125rem] tracking-[.13em] text-[#FF7A66]">
                  {s.n}
                </span>
                <h3 className="mt-7 text-[16px] font-semibold text-[#F4F3FF]">
                  {s.title}
                </h3>
                <p className="mt-3 max-w-[300px] text-base leading-6 text-[#C3BFDF]">
                  {s.body}
                </p>
              </article>
            ))}
          </div>
        </section>
        <section
          id="choice"
          className="border-y border-[#26233D] bg-[#0d0b1a]/75"
        >
          <div className="page-edge reveal grid items-center gap-12 py-[120px] md:grid-cols-2 max-sm:py-[72px]">
            <ConsentMoment />
            <div className="max-w-lg">
              <p className="text-sm text-[#FF7A66]">
                Consent stays in your hands
              </p>
              <h2 className="display-type mt-5 text-4xl font-medium leading-[1.04] sm:text-6xl">
                An interest
                <br />
                isn’t a yes.
              </h2>
              <p className="mt-5 text-[1.05rem] leading-[1.6] text-[#C3BFDF]">
                Category preferences help find relevant offers. Every brand
                still needs its own permission, and you can change that
                permission whenever you like.
              </p>
              <Link
                href="/register"
                className="mt-7 inline-flex items-center gap-2 text-[0.9375rem] font-medium text-[#F4F3FF]"
              >
                Set your own permissions <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
        <section
          id="offers"
          className="overflow-hidden py-[120px] max-sm:py-[72px]"
        >
          <div className="page-edge reveal">
            <div className="flex flex-wrap items-end justify-between gap-8">
              <div>
                <p className="text-sm text-[#FF7A66]">
                  A few things worth a look
                </p>
                <h2 className="display-type mt-4 text-4xl font-medium sm:text-6xl">
                  Good offers.
                  <br />
                  Your call.
                </h2>
              </div>
              <Sculpture name="ticket" />
              <p className="max-w-[310px] text-base leading-6 text-[#C3BFDF]">
                Sample brands and reward values are clearly marked as demo.
              </p>
            </div>
          </div>
          <OfferRail>
            {[...offers, ...offers, ...offers].map(
              ([initial, brand, title, category, reward, tint], i) => (
                <article
                  key={`${brand}-${i}`}
                  aria-hidden={i >= offers.length}
                  className="tilt-card offer-poster relative shrink-0 overflow-hidden rounded-[15px] border border-white/[.09]"
                  style={{ "--tint": tint } as React.CSSProperties}
                >
                  <div className="offer-art" aria-hidden="true">
                    <div className="poster-orb">
                      <span>{initial}</span>
                    </div>
                    <i />
                    <i />
                  </div>
                  <div className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-xs font-semibold tracking-wide text-white/90">
                    DEMO OFFER
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="text-xs font-semibold tracking-[.08em] text-white/85">
                      {category}
                    </p>
                    <h3 className="mt-1.5 max-w-[16rem] text-lg font-semibold leading-tight text-white">
                      {title}
                    </h3>
                    <div className="mt-3 flex items-center justify-between border-t border-white/20 pt-2">
                      <span className="text-sm text-white/90">{brand}</span>
                      <span className="text-base font-semibold text-white">
                        +{reward}
                      </span>
                    </div>
                  </div>
                </article>
              ),
            )}
          </OfferRail>
          <div className="page-edge mt-8 text-[0.8125rem] text-[#C3BFDF]">
            Sample offers · Rewards shown are simulated
          </div>
        </section>
        <section
          id="brands"
          className="reveal overflow-hidden border-t border-[#36334f] bg-[#14122A]/90"
        >
          <div className="page-edge flex flex-col gap-8 py-12 md:flex-row md:items-center md:justify-between lg:py-14">
            <div className="max-w-xl">
              <p className="text-sm text-[#FF7A66]">For brands</p>
              <h2 className="display-type mt-4 text-3xl font-medium leading-tight text-[#F4F3FF] sm:text-4xl">
                Be the offer they chose to see.
              </h2>
              <p className="mt-4 text-[1.05rem] leading-[1.6] text-[#C3BFDF]">
                Create a campaign for opted-in audiences and follow clearly
                labelled simulated engagement.
              </p>
            </div>
            <Sculpture name="horn" />
            <Link
              href="/register?role=advertiser"
              className="self-start rounded-full border border-[#7C5CFF] px-5 py-3 text-[0.9375rem] font-medium text-[#F4F3FF] transition hover:bg-[#7C5CFF]"
            >
              Explore advertiser tools{" "}
              <ArrowUpRight className="ml-2 inline" size={14} />
            </Link>
          </div>
        </section>
        <footer className="border-t border-[#26233D]">
          <div className="page-edge flex flex-wrap items-center justify-between gap-5 py-6">
            <Wordmark />
            <p className="text-[0.8125rem] text-[#C3BFDF]">
              Offers on your terms. Campaigns and rewards are simulated.
            </p>
            <div className="flex gap-5 text-sm text-[#C3BFDF]">
              <Link href="/login" className="hover:text-white">
                Log in
              </Link>
              <Link href="/register" className="hover:text-white">
                Join
              </Link>
            </div>
          </div>
        </footer>
      </main>
    </Experience>
  );
}
