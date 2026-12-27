"use client";
import { useEffect, useRef } from "react";
import { Capacitor } from "@capacitor/core";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "./auth";

export default function MobileShell() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const started = useRef(false);
  useEffect(() => {
    if (!Capacitor.isNativePlatform() || loading || started.current) return;
    started.current = true;
    const boot = window as Window & { perklyResume?: string };
    const saved = boot.perklyResume;
    delete boot.perklyResume;
    if (saved && /^\/dashboard(?:\/[a-z-]+)*\/?$/.test(saved)) {
      router.replace(user ? saved : "/login");
    } else if (saved && /^\/(login|register)\/?$/.test(saved)) {
      router.replace(user ? "/dashboard" : saved);
    } else if (user && path === "/") router.replace("/dashboard");
  }, [loading, user, path, router]);
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    document.documentElement.classList.add("native");
    const back =
      Capacitor.getPlatform() === "android"
        ? import("@capacitor/app").then(({ App }) =>
            App.addListener("backButton", ({ canGoBack }) => {
              const modal =
                document.querySelector<HTMLDialogElement>("dialog[open]");
              if (modal) return modal.close();
              const current = location.pathname.replace(/\/$/, "");
              if (!current || current === "/dashboard") void App.minimizeApp();
              else if (canGoBack) router.back();
              else
                router.replace(
                  current.startsWith("/dashboard/") ? "/dashboard" : "/",
                );
            }),
          )
        : null;
    function feedback(event: MouseEvent) {
      if ((event.target as Element)?.closest(".dash-mast nav a,.main-cta"))
        void import("@capacitor/haptics")
          .then(({ Haptics }) => Haptics.selectionChanged())
          .catch(() => {});
    }
    document.addEventListener("click", feedback);
    return () => {
      void back?.then((h) => h.remove());
      document.removeEventListener("click", feedback);
    };
  }, [router]);
  return null;
}
