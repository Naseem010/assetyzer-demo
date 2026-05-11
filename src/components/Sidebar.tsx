"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "./Logo";
import { useAuth } from "@/lib/auth-context";
import { initials } from "@/lib/format";
import { resetAll } from "@/lib/storage";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: "grid" },
  { href: "/dashboard/assets", label: "My Assets", icon: "coins" },
  { href: "/dashboard/send", label: "Send", icon: "send" },
  { href: "/dashboard/receive", label: "Receive", icon: "qr" },
  { href: "/dashboard/trade", label: "Trade", icon: "swap" },
  { href: "/dashboard/requests", label: "Payment Requests", icon: "request" },
  { href: "/dashboard/transactions", label: "Transactions", icon: "list" },
  { href: "/dashboard/create-asset", label: "Create Asset", icon: "plus" },
  { href: "/dashboard/settings", label: "Settings", icon: "gear" },
];

function Icon({ name }: { name: string }) {
  const stroke = "currentColor";
  const sw = 1.7;
  switch (name) {
    case "grid":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "coins":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <ellipse cx="9" cy="7" rx="6" ry="3" />
          <path d="M3 7v5c0 1.66 2.69 3 6 3" />
          <path d="M3 12v5c0 1.66 2.69 3 6 3" />
          <ellipse cx="15" cy="14" rx="6" ry="3" />
          <path d="M9 14v5c0 1.66 2.69 3 6 3s6-1.34 6-3v-5" />
        </svg>
      );
    case "send":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M22 2L11 13" />
          <path d="M22 2l-7 20-4-9-9-4 20-7z" />
        </svg>
      );
    case "qr":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <path d="M14 14h3M14 17v4M17 14v3M21 14v4M14 21h7" />
        </svg>
      );
    case "swap":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M7 16V4l-4 4M17 8v12l4-4" />
        </svg>
      );
    case "request":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    case "list":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <line x1="8" y1="6" x2="21" y2="6" />
          <line x1="8" y1="12" x2="21" y2="12" />
          <line x1="8" y1="18" x2="21" y2="18" />
          <line x1="3" y1="6" x2="3.01" y2="6" />
          <line x1="3" y1="12" x2="3.01" y2="12" />
          <line x1="3" y1="18" x2="3.01" y2="18" />
        </svg>
      );
    case "plus":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      );
    case "gear":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
  }
  return null;
}

export function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (!user) return null;

  function onLogout() {
    logout();
    router.push("/auth/login");
  }

  function onReset() {
    if (!confirm("Reset all demo data? This will clear users, assets and transactions.")) return;
    resetAll();
    logout();
    router.push("/");
    setTimeout(() => location.reload(), 100);
  }

  return (
    <aside className="w-64 shrink-0 hidden md:flex flex-col border-r border-[var(--border)] bg-[var(--surface)] min-h-screen">
      <div className="px-5 py-5">
        <Link href="/dashboard">
          <Logo />
        </Link>
      </div>

      <nav className="px-3 py-2 flex-1 space-y-0.5">
        {NAV.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                active
                  ? "bg-[var(--primary-soft)] text-white"
                  : "text-muted hover:text-white hover:bg-[var(--surface-2)]"
              }`}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[var(--border)] px-3 py-3">
        <div className="flex items-center gap-3 px-2 py-2 rounded-lg">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-medium"
            style={{ background: "linear-gradient(135deg,#7C5CFF,#22D3EE)", color: "#0A0B14" }}
          >
            {initials(user.firstName, user.lastName)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm truncate">
              {user.firstName} {user.lastName}
            </div>
            <div className="text-xs text-muted truncate mono">{user.paymail}</div>
          </div>
        </div>
        <div className="flex gap-2 mt-2">
          <button onClick={onLogout} className="btn btn-secondary flex-1 text-xs py-1.5">
            Log out
          </button>
          <button
            onClick={onReset}
            className="btn btn-ghost text-xs py-1.5"
            title="Reset all demo data"
          >
            Reset
          </button>
        </div>
      </div>
    </aside>
  );
}

export function MobileTopbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  if (!user) return null;
  return (
    <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--surface)]">
      <Link href="/dashboard">
        <Logo />
      </Link>
      <button
        onClick={() => {
          logout();
          router.push("/auth/login");
        }}
        className="btn btn-secondary text-xs py-1.5"
      >
        Log out
      </button>
    </div>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const items = [
    { href: "/dashboard", label: "Home", icon: "grid" },
    { href: "/dashboard/send", label: "Send", icon: "send" },
    { href: "/dashboard/receive", label: "Receive", icon: "qr" },
    { href: "/dashboard/trade", label: "Trade", icon: "swap" },
    { href: "/dashboard/transactions", label: "TXs", icon: "list" },
  ];
  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border)] bg-[var(--surface)] flex">
      {items.map((it) => {
        const active = pathname === it.href;
        return (
          <Link
            key={it.href}
            href={it.href}
            className={`flex-1 flex flex-col items-center py-2 text-[10px] gap-0.5 ${
              active ? "text-white" : "text-muted"
            }`}
          >
            <Icon name={it.icon} />
            <span>{it.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
