"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  findAssetById,
  findUserById,
  getUserHoldings,
  getUserTransactions,
} from "@/lib/storage";
import { Asset, Transaction } from "@/lib/types";
import { formatNumber, relativeTime } from "@/lib/format";
import { shortHash } from "@/lib/blockchain";

export default function DashboardHome() {
  const { user } = useAuth();
  const [holdings, setHoldings] = useState<{ asset: Asset; amount: number }[]>([]);
  const [recent, setRecent] = useState<Transaction[]>([]);

  useEffect(() => {
    if (!user) return;
    setHoldings(getUserHoldings(user.id));
    setRecent(getUserTransactions(user.id).slice(0, 6));
  }, [user]);

  if (!user) return null;

  const totalTokens = holdings.reduce((s, h) => s + h.amount, 0);
  const assetCount = holdings.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome back, {user.firstName}
          </h1>
          <p className="text-muted text-sm mt-1">
            Here&rsquo;s a snapshot of your tokenized portfolio.
          </p>
        </div>
        <span className="chip chip-success">KYB verified</span>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total tokens" value={formatNumber(totalTokens)} />
        <StatCard label="Distinct assets" value={`${assetCount}`} />
        <StatCard label="Recent transactions" value={`${recent.length}`} />
        <StatCard label="Account status" value="Active" chip="chip-success" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Your holdings</h2>
            <Link href="/dashboard/assets" className="text-xs text-muted hover:text-white">
              View all →
            </Link>
          </div>
          {holdings.length === 0 ? (
            <div className="text-muted text-sm py-8 text-center">
              You don&rsquo;t hold any tokens yet.{" "}
              <Link href="/dashboard/create-asset" className="text-[var(--primary)]">
                Create one
              </Link>
              .
            </div>
          ) : (
            <div className="space-y-2">
              {holdings.map((h) => (
                <HoldingRow key={h.asset.id} asset={h.asset} amount={h.amount} />
              ))}
            </div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-semibold mb-4">Quick actions</h2>
          <div className="grid grid-cols-2 gap-2">
            <QuickAction href="/dashboard/send" label="Send" color="#7C5CFF" />
            <QuickAction href="/dashboard/receive" label="Receive" color="#22D3EE" />
            <QuickAction href="/dashboard/trade" label="Trade" color="#FBBF24" />
            <QuickAction href="/dashboard/create-asset" label="Mint" color="#34D399" />
          </div>
          <div className="divider my-4" />
          <div className="text-xs text-muted mb-2">Your paymail</div>
          <div className="mono text-sm break-all">{user.paymail}</div>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Recent transactions</h2>
          <Link
            href="/dashboard/transactions"
            className="text-xs text-muted hover:text-white"
          >
            View all →
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="text-muted text-sm py-8 text-center">No transactions yet.</div>
        ) : (
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted">
                <tr className="text-left">
                  <th className="font-medium py-2">Type</th>
                  <th className="font-medium py-2">Asset</th>
                  <th className="font-medium py-2">Counterparty</th>
                  <th className="font-medium py-2 text-right">Amount</th>
                  <th className="font-medium py-2">Node</th>
                  <th className="font-medium py-2 text-right">When</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((tx) => (
                  <TxRow key={tx.id} tx={tx} userId={user.id} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  chip,
}: {
  label: string;
  value: string;
  chip?: string;
}) {
  return (
    <div className="card p-4">
      <div className="text-xs text-muted uppercase tracking-wider">{label}</div>
      <div className="mt-1 flex items-center justify-between">
        <div className="text-xl font-semibold">{value}</div>
        {chip ? <span className={`chip ${chip}`}>OK</span> : null}
      </div>
    </div>
  );
}

function QuickAction({ href, label, color }: { href: string; label: string; color: string }) {
  return (
    <Link
      href={href}
      className="card p-3 hover:border-[var(--primary)] transition-colors flex flex-col items-start gap-2"
    >
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center"
        style={{ background: `${color}22`, color }}
      >
        →
      </div>
      <div className="text-sm">{label}</div>
    </Link>
  );
}

export function HoldingRow({ asset, amount }: { asset: Asset; amount: number }) {
  return (
    <Link
      href={`/dashboard/send?asset=${asset.id}`}
      className="flex items-center gap-3 py-2.5 px-2 -mx-2 rounded-lg hover:bg-[var(--surface-2)]"
    >
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center text-xs font-semibold"
        style={{ background: "rgba(124,92,255,0.15)", color: "#7C5CFF" }}
      >
        {asset.symbol.slice(0, 3)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm truncate">{asset.contractTitle}</div>
        <div className="text-xs text-muted">
          {asset.assetType} · {asset.symbol}
        </div>
      </div>
      <div className="text-right">
        <div className="text-sm mono">{formatNumber(amount)}</div>
        <div className="text-xs text-muted">tokens</div>
      </div>
    </Link>
  );
}

function TxRow({ tx, userId }: { tx: Transaction; userId: string }) {
  const asset = findAssetById(tx.assetId);
  const isSender = tx.senderId === userId;
  const counterpartyId = tx.type === "mint" ? userId : isSender ? tx.receiverId : tx.senderId;
  const counterparty = findUserById(counterpartyId);

  return (
    <tr className="border-t border-[var(--border)]">
      <td className="py-3">
        {tx.type === "mint" ? (
          <span className="chip chip-primary">Mint</span>
        ) : isSender ? (
          <span className="chip chip-danger">Sent</span>
        ) : (
          <span className="chip chip-success">Received</span>
        )}
      </td>
      <td className="py-3">{asset?.contractTitle ?? "—"}</td>
      <td className="py-3 text-muted text-xs mono">
        {tx.type === "mint" ? "self" : counterparty?.paymail ?? "unknown"}
      </td>
      <td className="py-3 text-right mono">
        {isSender && tx.type !== "mint" ? "-" : "+"}
        {formatNumber(tx.amount)}
      </td>
      <td className="py-3 text-muted text-xs mono">{shortHash(tx.nodeHash)}</td>
      <td className="py-3 text-right text-muted text-xs">{relativeTime(tx.timestamp)}</td>
    </tr>
  );
}
