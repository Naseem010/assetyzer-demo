"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  findAssetById,
  findUserById,
  getAssets,
  getUserTransactions,
} from "@/lib/storage";
import { Asset, Transaction } from "@/lib/types";
import { formatDate, formatNumber } from "@/lib/format";
import { explorerUrl, shortHash } from "@/lib/blockchain";
import { Modal } from "@/components/Modal";

type Filter = "all" | "sent" | "received" | "mint" | "trade";

export default function TransactionsPage() {
  const { user } = useAuth();
  const [txs, setTxs] = useState<Transaction[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [assetFilter, setAssetFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Transaction | null>(null);

  useEffect(() => {
    if (!user) return;
    setTxs(getUserTransactions(user.id));
    setAssets(getAssets());
  }, [user]);

  const filtered = useMemo(() => {
    if (!user) return [];
    return txs.filter((t) => {
      if (assetFilter !== "all" && t.assetId !== assetFilter) return false;
      if (filter === "all") return true;
      if (filter === "mint") return t.type === "mint";
      if (filter === "trade") return t.type === "trade";
      if (filter === "sent") return t.senderId === user.id && t.type !== "mint";
      if (filter === "received") return t.receiverId === user.id && t.senderId !== user.id;
      return true;
    });
  }, [txs, filter, assetFilter, user]);

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Transactions</h1>
        <p className="text-muted text-sm mt-1">
          Immutable ledger of every transfer, mint and trade on your account.
        </p>
      </div>

      <div className="card p-4 flex items-center gap-3 flex-wrap">
        <div className="flex gap-1">
          {(["all", "sent", "received", "mint", "trade"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`btn ${filter === f ? "btn-primary" : "btn-ghost"} text-xs py-1.5 capitalize`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <label className="text-xs text-muted">Asset</label>
          <select
            className="select w-auto"
            value={assetFilter}
            onChange={(e) => setAssetFilter(e.target.value)}
          >
            <option value="all">All assets</option>
            {assets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.symbol}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-muted text-sm py-12 text-center">No transactions match.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted">
                <tr className="text-left bg-[var(--surface-2)]">
                  <th className="font-medium px-4 py-3">Type</th>
                  <th className="font-medium px-4 py-3">Asset</th>
                  <th className="font-medium px-4 py-3">Counterparty</th>
                  <th className="font-medium px-4 py-3 text-right">Amount</th>
                  <th className="font-medium px-4 py-3">Node hash</th>
                  <th className="font-medium px-4 py-3">When</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tx) => {
                  const asset = findAssetById(tx.assetId);
                  const isSender = tx.senderId === user.id;
                  const counterpartyId =
                    tx.type === "mint" ? user.id : isSender ? tx.receiverId : tx.senderId;
                  const counterparty = findUserById(counterpartyId);
                  return (
                    <tr
                      key={tx.id}
                      onClick={() => setSelected(tx)}
                      className="border-t border-[var(--border)] hover:bg-[var(--surface-2)] cursor-pointer"
                    >
                      <td className="px-4 py-3">
                        {tx.type === "mint" ? (
                          <span className="chip chip-primary">Mint</span>
                        ) : tx.type === "trade" ? (
                          <span className="chip chip-warning">Trade</span>
                        ) : isSender ? (
                          <span className="chip chip-danger">Sent</span>
                        ) : (
                          <span className="chip chip-success">Received</span>
                        )}
                      </td>
                      <td className="px-4 py-3">{asset?.contractTitle ?? "—"}</td>
                      <td className="px-4 py-3 text-muted mono text-xs">
                        {tx.type === "mint" ? "self" : counterparty?.paymail ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right mono">
                        {tx.type !== "mint" && isSender ? "-" : "+"}
                        {formatNumber(tx.amount)}
                      </td>
                      <td className="px-4 py-3 mono text-muted text-xs">
                        {shortHash(tx.nodeHash)}
                      </td>
                      <td className="px-4 py-3 text-muted text-xs whitespace-nowrap">
                        {formatDate(tx.timestamp)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Transaction details"
        size="md"
      >
        {selected ? <TxDetail tx={selected} userId={user.id} /> : null}
      </Modal>
    </div>
  );
}

function TxDetail({ tx, userId }: { tx: Transaction; userId: string }) {
  const asset = findAssetById(tx.assetId);
  const sender = findUserById(tx.senderId);
  const receiver = findUserById(tx.receiverId);
  const isSender = tx.senderId === userId;

  return (
    <div className="space-y-3 text-sm">
      <div className="card p-4 space-y-2">
        <Row label="Type" value={tx.type} />
        <Row label="Amount" value={`${formatNumber(tx.amount)} ${asset?.symbol ?? ""}`} mono />
        <Row label="Asset" value={asset?.contractTitle ?? "—"} />
        <Row
          label="From"
          value={tx.type === "mint" ? "Smart contract mint" : `${sender?.paymail} (${sender?.firstName})`}
          mono
        />
        <Row
          label="To"
          value={`${receiver?.paymail} (${receiver?.firstName})`}
          mono
        />
        <Row label="Memo" value={tx.memo} />
        <Row label="When" value={formatDate(tx.timestamp)} />
        <Row label="Block height" value={tx.blockHeight.toLocaleString()} mono />
        <Row label="Node hash" value={tx.nodeHash} mono />
        <Row
          label="Direction"
          value={tx.type === "mint" ? "Initial mint" : isSender ? "Outgoing" : "Incoming"}
        />
      </div>
      <a
        href={explorerUrl(tx.nodeHash)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-secondary w-full justify-center text-sm"
      >
        View on Whatsonchain ↗
      </a>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="text-muted whitespace-nowrap">{label}</span>
      <span className={`text-right break-all ${mono ? "mono" : ""}`}>{value}</span>
    </div>
  );
}
