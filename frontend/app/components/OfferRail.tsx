"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function OfferRail({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const track = ref.current!;
    const frame = track.parentElement!;
    const cards = Array.from(
      track.querySelectorAll<HTMLElement>(".offer-poster"),
    );
    const cycle = cards.filter((card) => card.getAttribute("aria-hidden") !== "true").length;
    let width = 0,
      offset = 0,
      boost = 0,
      lastY = scrollY,
      active = false,
      entered = false;
    let drag: number | null = null,
      lastX = 0,
      focus = false,
      hovering = false;
    const measure = () => {
      const span = cards[cycle].offsetLeft - cards[0].offsetLeft;
      if (width) offset *= span / width;
      width = span;
    };
    const resize = new ResizeObserver(measure);
    resize.observe(track);
    measure();
    const draw = () => {
      if (!width) return;
      offset = ((offset % width) + width) % width;
      track.style.transform = "translate3d(" + -offset + "px,0,0)";
    };
    const tick = (_: number, ms: number) => {
      if (!active || document.hidden || drag !== null || focus) return;
      const dt = Math.min(ms, 48) / 1000;
      const scroll = scrollY - lastY;
      lastY = scrollY;
      boost = Math.max(-36, Math.min(36, boost + scroll * 0.12));
      const blend = 1 - Math.exp(-3.5 * dt);
      offset += dt * (hovering ? 3 : 21) + boost * blend;
      boost *= 1 - blend;
      draw();
    };
    const enter = gsap
      .timeline({ paused: true })
      .fromTo(
        cards,
        {
          opacity: 0,
          y: 72,
          rotationX: -21,
          rotationZ: (i: number) => (i % 2 ? 4 : -4),
        },
        {
          opacity: 1,
          y: 0,
          rotationX: 0,
          rotationZ: 0,
          stagger: 0.09,
          duration: 0.88,
          ease: "power3.out",
          clearProps: "transform,opacity",
          immediateRender: false,
        },
      );
    const observer = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting;
        frame.classList.toggle("rail-active", active);
        lastY = scrollY;
        if (active && !entered) {
          entered = true;
          enter.play();
        }
      },
      { threshold: 0, rootMargin: "0px 0px -4% 0px" },
    );
    observer.observe(frame);
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || !e.isPrimary) return;
      drag = e.pointerId;
      lastX = e.clientX;
      boost = 0;
      frame.setPointerCapture(drag);
      frame.classList.add("rail-dragging");
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId === drag) {
        const delta = lastX - e.clientX;
        offset += delta;
        lastX = e.clientX;
        boost = Math.max(-160, Math.min(160, delta * 2.5));
        draw();
        return;
      }
      if (e.pointerType !== "mouse") return;
      const card = (e.target as Element).closest<HTMLElement>(".offer-poster");
      hovering = !!card;
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width,
        y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--gx", x * 100 + "%");
      card.style.setProperty("--gy", y * 100 + "%");
      card.style.setProperty("--rx", (0.5 - y) * 16 + "deg");
      card.style.setProperty("--ry", (x - 0.5) * 16 + "deg");
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== drag) return;
      drag = null;
      lastY = scrollY;
      frame.classList.remove("rail-dragging");
    };
    const leave = () => {
      hovering = false;
    };
    const onFocus = () => {
      focus = frame.matches(":focus-visible");
    };
    const blur = () => {
      focus = false;
      lastY = scrollY;
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      offset += ((e.key === "ArrowRight" ? 1 : -1) * width) / cycle;
      draw();
    };
    frame.addEventListener("pointerdown", down);
    frame.addEventListener("pointermove", move);
    frame.addEventListener("lostpointercapture", up);
    frame.addEventListener("pointerleave", leave);
    frame.addEventListener("focus", onFocus);
    frame.addEventListener("blur", blur);
    frame.addEventListener("keydown", key);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      resize.disconnect();
      observer.disconnect();
      enter.revert();
      frame.removeEventListener("pointerdown", down);
      frame.removeEventListener("pointermove", move);
      frame.removeEventListener("lostpointercapture", up);
      frame.removeEventListener("pointerleave", leave);
      frame.removeEventListener("focus", onFocus);
      frame.removeEventListener("blur", blur);
      frame.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <div
      className="offer-rail"
      role="region"
      tabIndex={0}
      aria-label="Sample offers. Use left and right arrows to browse."
    >
      <div className="offer-track flex w-max" ref={ref}>
        {children}
      </div>
    </div>
  );
}
