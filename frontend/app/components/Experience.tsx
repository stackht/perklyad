"use client";
import { useEffect, useRef, useState } from "react";
import ImmersiveCanvas from "./ImmersiveCanvas";
import gsap from "gsap";
import { ArrowUpRight, MessageCircle } from "lucide-react";

export default function Experience({
  children,
}: {
  children: React.ReactNode;
}) {
  const [contact, setContact] = useState(false);
  const button = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const onScroll = () => {
      setContact(
        (document.querySelector(".hero-stage")?.getBoundingClientRect()
          .bottom ?? 1) < 0,
      );
      document
        .querySelector(".landing-nav")
        ?.classList.toggle("nav-scrolled", scrollY > 40);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  function magnetic(e: React.MouseEvent<HTMLAnchorElement>) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    gsap.to(e.currentTarget, {
      x: (e.clientX - r.left - r.width / 2) * 0.12,
      y: (e.clientY - r.top - r.height / 2) * 0.12,
      duration: 0.25,
      ease: "power2.out",
    });
  }
  function reset() {
    if (button.current)
      gsap.to(button.current, {
        x: 0,
        y: 0,
        duration: 0.4,
        ease: "power3.out",
      });
  }
  return (
    <>
      <div className="experience-content">
        <ImmersiveCanvas />
        {children}
      </div>
      <a
        ref={button}
        href="mailto:hello@perkly.example"
        onMouseMove={magnetic}
        onMouseLeave={reset}
        className={`floating-contact ${contact ? "shown" : ""}`}
        aria-label="Contact Perkly"
      >
        <MessageCircle size={17} />
        <span>Talk to Perkly</span>
        <ArrowUpRight size={14} />
      </a>
    </>
  );
}
