"use client";
import Wordmark from "../components/Wordmark";
import "./dashboard.css";
import { useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth, Protected } from "../auth";
import {
  LayoutDashboard,
  Tag,
  Wallet,
  Heart,
  Settings,
  LogOut,
  Users,
  Briefcase,
  BarChart3,
} from "lucide-react";
const customer = [
  ["Overview", "/dashboard", "home"],
  ["Offers", "/dashboard/offers", "tag"],
  ["Brands", "/dashboard/brands", "heart"],
  ["Wallet", "/dashboard/wallet", "wallet"],
  ["Preferences", "/dashboard/preferences", "settings"],
];
const advertiser = [
  ["Overview", "/dashboard", "home"],
  ["Campaigns", "/dashboard/campaigns", "tag"],
  ["Analytics", "/dashboard/analytics", "chart"],
];
const admin = [
  ["Overview", "/dashboard", "home"],
  ["Campaign approvals", "/dashboard/campaigns", "tag"],
  ["Advertisers", "/dashboard/advertisers", "briefcase"],
  ["Users", "/dashboard/users", "users"],
];
const icons: Record<string, React.ElementType> = {
  home: LayoutDashboard,
  tag: Tag,
  heart: Heart,
  wallet: Wallet,
  settings: Settings,
  chart: BarChart3,
  briefcase: Briefcase,
  users: Users,
};
function Shell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const path = usePathname().replace(/\/$/, "");
  const links =
    user?.role === "admin"
      ? admin
      : user?.role === "advertiser"
        ? advertiser
        : customer;
  const menu = useRef<HTMLDetailsElement>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const close = () => menu.current?.removeAttribute("open");
    const outside = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menu.current?.open) {
        close();
        menu.current.querySelector("summary")?.focus();
      }
    };
    close();
    const active = nav.current?.querySelector<HTMLElement>("[aria-current]");
    if (active && nav.current) nav.current.scrollLeft = active.offsetLeft - 16;
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [path]);
  return (
    <div className="dash">
      <div className="dash-sky" aria-hidden="true" />
      <header className="dash-mast">
        <div className="dash-wrap">
          <Wordmark />
          <nav ref={nav} aria-label="Dashboard">
            {links.map(([name, url, icon]) => {
              const Icon = icons[icon];
              const active =
                path === url ||
                (url !== "/dashboard" && path.startsWith(url + "/"));
              return (
                <Link
                  key={url}
                  aria-label={name}
                  data-tab={
                    (
                      {
                        Overview: "Home",
                        Preferences: "Settings",
                        "Campaign approvals": "Review",
                        Advertisers: "Brands",
                      } as Record<string, string>
                    )[name] ?? name
                  }
                  href={url}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={17} strokeWidth={1.8} />
                  {name}
                </Link>
              );
            })}
          </nav>
          <details ref={menu} className="dash-user">
            <summary aria-label="Account menu">
              <span className="dash-avatar">
                {user?.name
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()}
              </span>
              <span className="dash-name">
                {user?.name}
                <small>{user?.role}</small>
              </span>
              <ChevronDown size={16} />
            </summary>
            <div>
              <strong>{user?.name}</strong>
              <p>{user?.email}</p>
              <button
                onClick={async () => {
                  await logout();
                  router.push("/");
                }}
              >
                <LogOut size={16} />
                Log out
              </button>
            </div>
          </details>
        </div>
      </header>
      <main className="dash-wrap dash-main" key={path}>
        {user?.demo && (
          <p className="mb-5 rounded-xl border border-violet-400/30 bg-violet-500/10 px-4 py-3 text-sm text-violet-100">
            <strong>Demo mode</strong> · Sample data only. Changes stay in this
            session.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Protected>
      <Shell>{children}</Shell>
    </Protected>
  );
}
