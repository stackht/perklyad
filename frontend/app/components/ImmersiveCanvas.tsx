"use client";
import SceneLoader from "./SceneLoader";
import { useCallback, useEffect, useRef, useState } from "react";
import { chapterPose, heroExit } from "./sceneMotion";
import OrbitTokenArt from "./OrbitTokenArt";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
const RewardCanvas = dynamic(() => import("./RewardCanvas"));
const reduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function OrbitFallback() {
  const orbit = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = orbit.current;
    if (!node) return;
    const move = (event: PointerEvent) => {
      node.style.setProperty(
        "--yaw",
        (event.clientX / innerWidth - 0.5) * 30 + "deg",
      );
      node.style.setProperty(
        "--pitch",
        (0.5 - event.clientY / innerHeight) * 30 + "deg",
      );
    };
    const scroll = () => {
      const progress = scrollY / innerHeight;

      const exit = heroExit(progress);
      const mobile = innerWidth < 768;
      node.style.setProperty("--offset", 24 + 9 * exit + "vw");
      node.style.opacity = String(1 - exit);
      node.style.top = (mobile ? 77 : 50) - exit * (mobile ? 53 : 38) + "%";
      node.style.setProperty("--turn", exit * 120 + "deg");
      node.style.setProperty("--zoom", String(1 - exit));
    };
    scroll();
    window.addEventListener("pointermove", move);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, []);
  return (
    <div className="orbit-stage" ref={orbit}>
      <OrbitTokenArt />
    </div>
  );
}
export default function ImmersiveCanvas() {
  const [mode, setMode] = useState<"loading" | "live" | "fallback">("loading");
  const [percent, setPercent] = useState(0);
  const report = useCallback(
    (done: number, total: number) =>
      setPercent((prev) => Math.max(prev, Math.round((done * 100) / total))),
    [],
  );
  useEffect(() => {
    if (percent !== 100 || mode !== "loading") return;
    const timer = setTimeout(() => setMode("live"), 300);
    return () => clearTimeout(timer);
  }, [percent, mode]);
  const onMode = useCallback((next: "live" | "fallback") => {
    if (next === "fallback") setMode(next);
  }, []);
  const ready = mode !== "loading";
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (ready || !visible) return;
    const timer = setTimeout(() => setMode("fallback"), 15000);
    return () => clearTimeout(timer);
  }, [ready, visible, percent]);
  const [reduce, setReduce] = useState(reduced);
  const canvas = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = canvas.current;
    if (!layer) return;
    let x = 0,
      y = 0,
      frame = 0;
    const models = Array.from(
      document.querySelectorAll<HTMLElement>(".landing-dark .sculpture"),
    );
    const paint = () => {
      const poses =
        mode === "fallback"
          ? models.map((model) => {
              const r = model.getBoundingClientRect();
              const pose = chapterPose(
                1 - (r.top + r.height / 2) / innerHeight,
              );
              return {
                ...pose,
                side: r.left + r.width / 2 > innerWidth / 2 ? 1 : -1,
              };
            })
          : [];
      for (let index = 0; index < models.length; index++) {
        const model = models[index];
        const pose = poses[index];
        if (pose) {
          const { presence, turn, side } = pose;
          model.style.setProperty("--arrival", String(presence));
          model.style.setProperty("--sweep-x", side * turn * 22 + "%");
          model.style.setProperty("--sweep-y", -turn * 14 + "%");
          model.style.setProperty("--sweep-turn", turn * side * -64 + "deg");
        }
        model.dataset.x = String(x);
        model.dataset.y = String(y);
        model.style.setProperty("--pointer-turn", x * 22 + "deg");
        model.style.setProperty("--pointer-tip", -y * 15 + "deg");
        model.style.setProperty("--pass", String(scrollY / innerHeight));
      }
      frame = 0;
      const phase = (window.scrollY / Math.max(1, innerHeight)) * 1.5;
      const sweep = Math.sin(phase);
      const lift = Math.cos(phase) - 1;
      layer.style.setProperty("--violet-x", x * 15 - sweep * 16 + "vw");
      layer.style.setProperty("--violet-y", y * 14 + lift * 10 + "vh");
      layer.style.setProperty("--coral-x", -x * 10 + sweep * 11 + "vw");
      layer.style.setProperty("--coral-y", -y * 12 - lift * 7 + "vh");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      x = (2 * event.clientX) / innerWidth - 1;
      y = (2 * event.clientY) / innerHeight - 1;
      schedule();
    };
    const reset = () => {
      x = y = 0;
      schedule();
    };
    paint();
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", reset);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [mode]);
  useEffect(() => {
    setReduce(reduced());
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cb = () => setReduce(q.matches);
    const visibility = () =>
      setVisible(
        !document.hidden && !document.querySelector(".perkly-story[open]"),
      );
    q.addEventListener("change", cb);
    visibility();
    document.addEventListener("perkly:story", visibility);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      q.removeEventListener("change", cb);
      document.removeEventListener("perkly:story", visibility);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    gsap.registerPlugin(ScrollTrigger);
    const callbacks: Array<() => void> = [];
    const ctx = gsap.context(() => {
      const headings = gsap.utils.toArray<HTMLElement>("section h2");
      headings.forEach((el) =>
        gsap.from(el, {
          clipPath: "inset(0 0 100% 0)",
          y: reduce ? 0 : 24,
          opacity: 0,
          duration: reduce ? 0.3 : 0.85,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 91%", once: true },
        }),
      );
      if (reduce) return;
      gsap.fromTo(
        ".hero-line",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
          delay: 0.1,
        },
      );
      gsap.fromTo(
        ".hero-copy",
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.58 },
      );
      gsap.fromTo(
        ".main-cta",
        { scale: 0.7, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 1.4,
          ease: "power3.out",
          delay: 0.45,
        },
      );
      gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) =>
        gsap.fromTo(
          el,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 82%", once: true },
          },
        ),
      );
      const step = gsap.utils.toArray<HTMLElement>(".step-item");
      const media = gsap.matchMedia();
      callbacks.push(() => media.revert());
      media.add("(min-width: 768px)", () => {
        if (!step.length) return;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: "#how",
            start: "top top",
            end: "+=900",
            pin: true,
            scrub: 1,
          },
        });
        step.forEach((el, i) =>
          tl.fromTo(
            el,
            { opacity: i === 0 ? 1 : 0.72, y: 12 },
            { opacity: 1, y: 0, duration: 1 },
            i,
          ),
        );
      });
    }, canvas.current?.parentElement ?? undefined);
    return () => {
      callbacks.forEach((fn) => fn());
      ctx.revert();
    };
  }, [reduce, ready]);
  return (
    <div
      ref={canvas}
      className="fixed-in-scene"
      data-stage={mode}
      data-motion={visible ? "on" : "off"}
      aria-hidden={ready}
    >
      <SceneLoader percent={percent} />
      {mode === "fallback" && <OrbitFallback />}
      {mode !== "fallback" && (
        <RewardCanvas report={report} visible={visible} setMode={onMode} />
      )}
    </div>
  );
}
