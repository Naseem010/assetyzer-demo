"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Logo } from "@/components/Logo";

export default function Landing() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [user, loading, router]);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="max-w-6xl mx-auto w-full px-6 py-5 flex items-center justify-between">
        <Logo />
        <nav className="flex items-center gap-2">
          <Link href="/auth/login" className="btn btn-ghost">
            Log in
          </Link>
          <Link href="/auth/register" className="btn btn-primary">
            Get started
          </Link>
        </nav>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-6 pt-12 pb-20">
        <section className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="chip chip-primary mb-5">Blockchain · BSV · MVP demo</span>
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-tight">
              Tokenize real-world assets.
              <br />
              Trade them like crypto.
            </h1>
            <p className="text-muted mt-5 text-lg leading-relaxed max-w-xl">
              Assetyzer turns illiquid assets — real estate, gold, fine art — into
              fractional tokens on a blockchain ledger. Mint, send, trade and audit
              every transaction immutably.
            </p>
            <div className="flex flex-wrap gap-3 mt-7">
              <Link href="/auth/register" className="btn btn-primary">
                Create an account →
              </Link>
              <Link href="/auth/login" className="btn btn-secondary">
                Try the demo
              </Link>
            </div>
            <div className="mt-6 text-xs text-muted">
              Demo accounts: <span className="mono">alice@demo.io</span>,{" "}
              <span className="mono">bob@demo.io</span>,{" "}
              <span className="mono">carol@demo.io</span> · password{" "}
              <span className="mono">password</span>
            </div>
          </div>

          <div className="card p-6 sm:p-8 relative overflow-hidden">
            <div
              className="absolute -top-20 -right-20 w-72 h-72 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(124,92,255,0.25), transparent 70%)",
              }}
            />
            <div className="relative">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-xs text-muted uppercase tracking-wider">
                    Total portfolio
                  </div>
                  <div className="text-3xl font-semibold mt-1">9,180 tokens</div>
                </div>
                <span className="chip chip-success">+ 12.4%</span>
              </div>
              <div className="divider my-3" />
              {[
                { name: "Marina Heights", symbol: "MRH", amt: 9000, color: "#7C5CFF" },
                { name: "Vault Gold", symbol: "VGLD", amt: 120, color: "#FBBF24" },
                { name: "Sunset over Bombay", symbol: "ART1", amt: 60, color: "#22D3EE" },
              ].map((h) => (
                <div key={h.symbol} className="flex items-center gap-3 py-2.5">
                  <div
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-semibold"
                    style={{ background: `${h.color}22`, color: h.color }}
                  >
                    {h.symbol.slice(0, 2)}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm">{h.name}</div>
                    <div className="text-xs text-muted">{h.symbol}</div>
                  </div>
                  <div className="text-sm mono">{h.amt.toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-20">
          <h2 className="text-2xl font-semibold tracking-tight mb-6">What you get</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                t: "Mint tokenized assets",
                d: "Create smart-contract-backed tokens for real estate, commodities, or art.",
              },
              {
                t: "Paymail transfers",
                d: "Move tokens to anyone using a simple paymail address — no wallet keys.",
              },
              {
                t: "Peer-to-peer trading",
                d: "Propose token-for-token trades with expiry. Counterparty accepts or rejects.",
              },
              {
                t: "Payment requests",
                d: "Send a request for tokens. Recipient pays in one click.",
              },
              {
                t: "Immutable ledger",
                d: "Every transaction creates a new node with hash and block height.",
              },
              {
                t: "KYB verified",
                d: "Business onboarding before users can mint or trade.",
              },
            ].map((c) => (
              <div key={c.t} className="card p-5">
                <div className="font-medium">{c.t}</div>
                <div className="text-sm text-muted mt-1">{c.d}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border)] py-6">
        <div className="max-w-6xl mx-auto px-6 text-xs text-muted flex items-center justify-between flex-wrap gap-2">
          <div>© 2026 Assetyzer · MVP demo (browser localStorage)</div>
          <div>Built with Next.js · React · Tailwind</div>
        </div>
      </footer>
    </div>
  );
}
