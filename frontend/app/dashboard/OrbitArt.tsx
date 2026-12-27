"use client";
import { useRef, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import OrbitTokenArt from "../components/OrbitTokenArt";
const RewardCanvas = dynamic(() => import("../components/RewardCanvas"), {
  ssr: false,
});
export default function OrbitArt() {
  const root = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"loading" | "live" | "fallback">("loading");
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    let onScreen = true;
    const update = () =>
      setVisible(
        onScreen &&
          !document.hidden &&
          !document.querySelector(".perkly-story[open]"),
      );
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    observer.observe(root.current!);
    update();
    document.addEventListener("perkly:story", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("perkly:story", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  useEffect(() => {
    if (mode !== "loading" || !visible) return;
    const timer = setTimeout(() => setMode("fallback"), 6500);
    return () => clearTimeout(timer);
  }, [mode, visible]);
  return (
    <div className="dash-art" ref={root} aria-hidden="true">
      <svg viewBox="0 0 640 320" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: 96 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 179.7) % 640}
            cy={(i * i * 13.17) % 320}
            r={i % 7 === 0 ? 1.5 : 0.8}
            fill="#fff"
            opacity={0.25 + (i % 5) * 0.13}
          />
        ))}
      </svg>
      <div className="dash-orbit" data-stage={mode}>
        {mode === "loading" && <div className="dash-loader" />}
        {mode === "fallback" ? (
          <div className="orbit-stage">
            <OrbitTokenArt />
          </div>
        ) : (
          <RewardCanvas embedded visible={visible} setMode={setMode} />
        )}
      </div>
    </div>
  );
}
