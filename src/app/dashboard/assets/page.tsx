"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { findUserById, getAssets, getUserBalance, getUserHoldings } from "@/lib/storage";
import { Asset } from "@/lib/types";
import { formatNumber, formatDate } from "@/lib/format";
import { shortHash } from "@/lib/blockchain";

export default function AssetsPage() {
  const { user } = useAuth();
  const [holdings, setHoldings] = useState<{ asset: Asset; amount: number }[]>([]);
  const [allAssets, setAllAssets] = useState<Asset[]>([]);

  useEffect(() => {
    if (!user) return;
    setHoldings(getUserHoldings(user.id));
    setAllAssets(getAssets());
  }, [user]);

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My assets</h1>
          <p className="text-muted text-sm mt-1">
            Tokens you currently hold, plus everything on the platform.
          </p>
        </div>
        <Link href="/dashboard/create-asset" className="btn btn-primary">
          + Create asset
        </Link>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold mb-4">Your holdings</h2>
        {holdings.length === 0 ? (
          <div className="text-muted text-sm py-6 text-center">
            You don&rsquo;t hold any tokens.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {holdings.map((h) => {
              const creator = findUserById(h.asset.creatorId);
              return (
                <div key={h.asset.id} className="card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium">{h.asset.contractTitle}</div>
                      <div className="text-xs text-muted mt-0.5">
                        {h.asset.assetType} · {h.asset.symbol}
                      </div>
                    </div>
                    <span className="chip chip-primary">{formatNumber(h.amount)}</span>
                  </div>
                  {h.asset.description ? (
                    <p className="text-xs text-muted mt-2 line-clamp-2">
                      {h.asset.description}
                    </p>
                  ) : null}
                  <div className="mt-3 text-xs text-muted">
                    Contract <span className="mono">{shortHash(h.asset.contractAddress)}</span> ·
                    Issued by {creator?.firstName ?? "?"} {creator?.lastName ?? ""}
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Link
                      href={`/dashboard/send?asset=${h.asset.id}`}
                      className="btn btn-secondary text-xs py-1.5"
                    >
                      Send
                    </Link>
                    <Link
                      href={`/dashboard/trade?offer=${h.asset.id}`}
                      className="btn btn-secondary text-xs py-1.5"
                    >
                      Trade
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="card p-5">
        <h2 className="font-semibold mb-4">All assets on Assetyzer</h2>
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted">
              <tr className="text-left">
                <th className="font-medium py-2">Asset</th>
                <th className="font-medium py-2">Type</th>
                <th className="font-medium py-2 text-right">Total supply</th>
                <th className="font-medium py-2 text-right">Your balance</th>
                <th className="font-medium py-2">Issuer</th>
                <th className="font-medium py-2">Created</th>
              </tr>
            </thead>
            <tbody>
              {allAssets.map((a) => {
                const bal = getUserBalance(user.id, a.id);
                const creator = findUserById(a.creatorId);
                return (
                  <tr key={a.id} className="border-t border-[var(--border)]">
                    <td className="py-3">
                      <div>{a.contractTitle}</div>
                      <div className="text-xs text-muted mono">{a.symbol}</div>
                    </td>
                    <td className="py-3 text-muted">{a.assetType}</td>
                    <td className="py-3 text-right mono">{formatNumber(a.totalTokens)}</td>
                    <td className="py-3 text-right mono">{formatNumber(bal)}</td>
                    <td className="py-3 text-muted text-xs">
                      {creator?.firstName} {creator?.lastName}
                    </td>
                    <td className="py-3 text-muted text-xs">{formatDate(a.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
