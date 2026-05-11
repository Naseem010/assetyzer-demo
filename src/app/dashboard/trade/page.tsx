"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  addTrade,
  addTransaction,
  adjustBalance,
  findAssetById,
  findUserById,
  findUserByPaymail,
  getAssets,
  getTrades,
  getUserHoldings,
  updateTrade,
} from "@/lib/storage";
import { Asset, Trade } from "@/lib/types";
import { useToast } from "@/components/Toast";
import { Modal } from "@/components/Modal";
import { formatNumber, relativeTime } from "@/lib/format";
import { currentBlockHeight, generateNodeHash, shortHash } from "@/lib/blockchain";

function TradeInner() {
  const { user } = useAuth();
  const toast = useToast();
  const params = useSearchParams();
  const initialOffer = params.get("offer") ?? "";

  const [tab, setTab] = useState<"new" | "sent" | "incoming">("new");
  const [holdings, setHoldings] = useState<{ asset: Asset; amount: number }[]>([]);
  const [allAssets, setAllAssets] = useState<Asset[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);

  const [counterparty, setCounterparty] = useState("");
  const [offerAssetId, setOfferAssetId] = useState(initialOffer);
  const [offerAmount, setOfferAmount] = useState("");
  const [requestAssetId, setRequestAssetId] = useState("");
  const [requestAmount, setRequestAmount] = useState("");
  const [expiryHours, setExpiryHours] = useState("48");

  const [reviewOpen, setReviewOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function refresh() {
    if (!user) return;
    setHoldings(getUserHoldings(user.id));
    setAllAssets(getAssets());
    setTrades(getTrades());
  }

  useEffect(() => {
    refresh();
  }, [user]);

  useEffect(() => {
    if (!offerAssetId && holdings.length > 0) setOfferAssetId(holdings[0].asset.id);
  }, [holdings, offerAssetId]);

  useEffect(() => {
    if (!requestAssetId && allAssets.length > 0) {
      const other = allAssets.find((a) => a.id !== offerAssetId);
      if (other) setRequestAssetId(other.id);
    }
  }, [allAssets, offerAssetId, requestAssetId]);

  const offerAsset = useMemo(
    () => allAssets.find((a) => a.id === offerAssetId),
    [allAssets, offerAssetId]
  );
  const requestAsset = useMemo(
    () => allAssets.find((a) => a.id === requestAssetId),
    [allAssets, requestAssetId]
  );

  const offerBalance =
    holdings.find((h) => h.asset.id === offerAssetId)?.amount ?? 0;

  const exchangeRate =
    Number(offerAmount) > 0 && Number(requestAmount) > 0
      ? Number(requestAmount) / Number(offerAmount)
      : 0;

  if (!user) return null;

  const sentTrades = trades.filter((t) => t.offerUserId === user.id);
  const incomingTrades = trades.filter(
    (t) =>
      t.counterpartyPaymail.toLowerCase() === user.paymail.toLowerCase() &&
      t.status === "pending"
  );

  function openReview(e: React.FormEvent) {
    e.preventDefault();
    if (!counterparty.trim()) return toast("Counterparty paymail required", "error");
    if (counterparty.trim().toLowerCase() === user!.paymail.toLowerCase())
      return toast("You can't trade with yourself", "error");
    if (!findUserByPaymail(counterparty.trim()))
      return toast("Counterparty not found on Assetyzer", "error");
    if (!offerAssetId || !requestAssetId) return toast("Pick both assets", "error");
    if (offerAssetId === requestAssetId)
      return toast("Offer and request must differ", "error");
    const oa = Number(offerAmount);
    const ra = Number(requestAmount);
    if (!Number.isFinite(oa) || oa <= 0) return toast("Offer amount invalid", "error");
    if (!Number.isFinite(ra) || ra <= 0) return toast("Request amount invalid", "error");
    if (oa > offerBalance) return toast("Insufficient balance", "error");
    const eh = Number(expiryHours);
    if (!Number.isFinite(eh) || eh <= 0) return toast("Expiry invalid", "error");
    setReviewOpen(true);
  }

  function submit() {
    if (!user) return;
    setSubmitting(true);
    setTimeout(() => {
      const now = Date.now();
      addTrade({
        id: "tr_" + Math.random().toString(36).slice(2, 10),
        offerUserId: user.id,
        counterpartyPaymail: counterparty.trim(),
        offerAssetId,
        offerAmount: Number(offerAmount),
        requestAssetId,
        requestAmount: Number(requestAmount),
        expiry: now + Number(expiryHours) * 60 * 60 * 1000,
        status: "pending",
        createdAt: now,
      });
      setReviewOpen(false);
      setSubmitting(false);
      toast("Trade offer published", "success");
      setOfferAmount("");
      setRequestAmount("");
      setCounterparty("");
      setTab("sent");
      refresh();
    }, 900);
  }

  function acceptTrade(t: Trade) {
    if (!user) return;
    const offerUser = findUserById(t.offerUserId);
    if (!offerUser) return;
    const myOfferBalance =
      holdings.find((h) => h.asset.id === t.requestAssetId)?.amount ?? 0;
    if (myOfferBalance < t.requestAmount) {
      toast(`You need ${formatNumber(t.requestAmount)} of the requested asset to accept`, "error");
      return;
    }
    // Atomic swap: offerUser pays offerAmount of offerAsset to me; I pay requestAmount of requestAsset to offerUser.
    adjustBalance(offerUser.id, t.offerAssetId, -t.offerAmount);
    adjustBalance(user.id, t.offerAssetId, t.offerAmount);
    adjustBalance(user.id, t.requestAssetId, -t.requestAmount);
    adjustBalance(offerUser.id, t.requestAssetId, t.requestAmount);

    const now = Date.now();
    const hash1 = generateNodeHash();
    const hash2 = generateNodeHash();
    const block = currentBlockHeight();
    addTransaction({
      id: "tx_" + Math.random().toString(36).slice(2, 10),
      senderId: offerUser.id,
      receiverId: user.id,
      assetId: t.offerAssetId,
      amount: t.offerAmount,
      memo: `Trade accepted — leg 1`,
      nodeHash: hash1,
      blockHeight: block,
      timestamp: now,
      type: "trade",
    });
    addTransaction({
      id: "tx_" + Math.random().toString(36).slice(2, 10),
      senderId: user.id,
      receiverId: offerUser.id,
      assetId: t.requestAssetId,
      amount: t.requestAmount,
      memo: `Trade accepted — leg 2`,
      nodeHash: hash2,
      blockHeight: block,
      timestamp: now,
      type: "trade",
    });
    updateTrade(t.id, { status: "accepted" });
    toast("Trade settled on-chain", "success");
    refresh();
  }

  function rejectTrade(t: Trade) {
    updateTrade(t.id, { status: "rejected" });
    toast("Trade rejected", "info");
    refresh();
  }

  function cancelTrade(t: Trade) {
    updateTrade(t.id, { status: "cancelled" });
    toast("Trade cancelled", "info");
    refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Trade tokens</h1>
        <p className="text-muted text-sm mt-1">
          Propose a token-for-token swap with another paymail. The counterparty can accept
          or reject; on accept, the trade settles atomically.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setTab("new")}
          className={`btn ${tab === "new" ? "btn-primary" : "btn-secondary"} text-sm`}
        >
          New trade
        </button>
        <button
          onClick={() => setTab("sent")}
          className={`btn ${tab === "sent" ? "btn-primary" : "btn-secondary"} text-sm`}
        >
          My offers ({sentTrades.length})
        </button>
        <button
          onClick={() => setTab("incoming")}
          className={`btn ${tab === "incoming" ? "btn-primary" : "btn-secondary"} text-sm`}
        >
          Incoming ({incomingTrades.length})
        </button>
      </div>

      {tab === "new" ? (
        <form onSubmit={openReview} className="card p-6 space-y-4 max-w-2xl">
          <div>
            <label className="label">Counterparty paymail</label>
            <input
              className="input mono"
              value={counterparty}
              onChange={(e) => setCounterparty(e.target.value)}
              required
              placeholder="bob@assetyzer.io"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label">You offer</label>
              <select
                className="select"
                value={offerAssetId}
                onChange={(e) => setOfferAssetId(e.target.value)}
              >
                {holdings.map((h) => (
                  <option key={h.asset.id} value={h.asset.id}>
                    {h.asset.symbol} — bal {formatNumber(h.amount)}
                  </option>
                ))}
              </select>
              <input
                className="input mono mt-2"
                placeholder="Amount"
                value={offerAmount}
                onChange={(e) => setOfferAmount(e.target.value)}
                inputMode="decimal"
                required
              />
              <div className="text-xs text-muted mt-1">
                Available: <span className="mono">{formatNumber(offerBalance)}</span>{" "}
                {offerAsset?.symbol ?? ""}
              </div>
            </div>

            <div>
              <label className="label">You want</label>
              <select
                className="select"
                value={requestAssetId}
                onChange={(e) => setRequestAssetId(e.target.value)}
              >
                {allAssets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.symbol} — {a.contractTitle}
                  </option>
                ))}
              </select>
              <input
                className="input mono mt-2"
                placeholder="Amount"
                value={requestAmount}
                onChange={(e) => setRequestAmount(e.target.value)}
                inputMode="decimal"
                required
              />
              <div className="text-xs text-muted mt-1">
                Exchange rate:{" "}
                {exchangeRate
                  ? `1 ${offerAsset?.symbol} = ${exchangeRate.toFixed(4)} ${requestAsset?.symbol}`
                  : "—"}
              </div>
            </div>
          </div>

          <div>
            <label className="label">Offer expiry (hours)</label>
            <input
              className="input mono"
              value={expiryHours}
              onChange={(e) => setExpiryHours(e.target.value)}
              inputMode="numeric"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-full">
            Review trade →
          </button>
        </form>
      ) : null}

      {tab === "sent" ? (
        <div className="space-y-3">
          {sentTrades.length === 0 ? (
            <div className="card p-6 text-muted text-sm text-center">No trades yet.</div>
          ) : (
            sentTrades.map((t) => (
              <TradeCard
                key={t.id}
                trade={t}
                userView="sender"
                onCancel={() => cancelTrade(t)}
              />
            ))
          )}
        </div>
      ) : null}

      {tab === "incoming" ? (
        <div className="space-y-3">
          {incomingTrades.length === 0 ? (
            <div className="card p-6 text-muted text-sm text-center">
              No incoming trade offers.
            </div>
          ) : (
            incomingTrades.map((t) => (
              <TradeCard
                key={t.id}
                trade={t}
                userView="receiver"
                onAccept={() => acceptTrade(t)}
                onReject={() => rejectTrade(t)}
              />
            ))
          )}
        </div>
      ) : null}

      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="Confirm trade offer"
        footer={
          <>
            <button
              className="btn btn-secondary"
              onClick={() => setReviewOpen(false)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button className="btn btn-primary" onClick={submit} disabled={submitting}>
              {submitting ? "Publishing…" : "Publish offer"}
            </button>
          </>
        }
      >
        <div className="card p-4 space-y-2 text-sm">
          <Row label="Counterparty" value={counterparty} mono />
          <Row
            label="You offer"
            value={`${formatNumber(Number(offerAmount))} ${offerAsset?.symbol ?? ""}`}
            mono
          />
          <Row
            label="You request"
            value={`${formatNumber(Number(requestAmount))} ${requestAsset?.symbol ?? ""}`}
            mono
          />
          <Row
            label="Rate"
            value={`1 ${offerAsset?.symbol ?? ""} ≈ ${exchangeRate.toFixed(4)} ${
              requestAsset?.symbol ?? ""
            }`}
            mono
          />
          <Row label="Expires" value={`${expiryHours} hours from now`} />
        </div>
      </Modal>
    </div>
  );
}

function TradeCard({
  trade,
  userView,
  onAccept,
  onReject,
  onCancel,
}: {
  trade: Trade;
  userView: "sender" | "receiver";
  onAccept?: () => void;
  onReject?: () => void;
  onCancel?: () => void;
}) {
  const offerAsset = findAssetById(trade.offerAssetId);
  const requestAsset = findAssetById(trade.requestAssetId);
  const offerer = findUserById(trade.offerUserId);
  const expired = trade.status === "pending" && trade.expiry < Date.now();

  const statusChip =
    trade.status === "pending" && !expired ? (
      <span className="chip chip-warning">Pending</span>
    ) : trade.status === "accepted" ? (
      <span className="chip chip-success">Settled</span>
    ) : trade.status === "rejected" ? (
      <span className="chip chip-danger">Rejected</span>
    ) : trade.status === "cancelled" ? (
      <span className="chip">Cancelled</span>
    ) : (
      <span className="chip chip-danger">Expired</span>
    );

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <div className="text-xs text-muted">
            {userView === "sender" ? "To" : "From"}{" "}
            <span className="mono">
              {userView === "sender" ? trade.counterpartyPaymail : offerer?.paymail}
            </span>{" "}
            · {relativeTime(trade.createdAt)}
          </div>
          <div className="mt-2 flex items-center gap-3 flex-wrap text-sm">
            <span className="chip chip-primary">
              {userView === "sender" ? "You offer" : "They offer"}:{" "}
              {formatNumber(trade.offerAmount)} {offerAsset?.symbol}
            </span>
            <span className="text-muted">⇄</span>
            <span className="chip chip-primary">
              {userView === "sender" ? "You want" : "They want"}:{" "}
              {formatNumber(trade.requestAmount)} {requestAsset?.symbol}
            </span>
          </div>
        </div>
        {statusChip}
      </div>

      <div className="text-xs text-muted mt-3">
        Expires {new Date(trade.expiry).toLocaleString()}
      </div>

      {trade.status === "pending" && !expired ? (
        <div className="flex gap-2 mt-4 flex-wrap">
          {userView === "receiver" ? (
            <>
              <button onClick={onAccept} className="btn btn-primary text-sm py-1.5">
                Accept & settle
              </button>
              <button onClick={onReject} className="btn btn-danger text-sm py-1.5">
                Reject
              </button>
            </>
          ) : (
            <button onClick={onCancel} className="btn btn-danger text-sm py-1.5">
              Cancel offer
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted">{label}</span>
      <span className={`text-right break-all ${mono ? "mono" : ""}`}>{value}</span>
    </div>
  );
}

export default function TradePage() {
  return (
    <Suspense fallback={<div className="text-muted text-sm">Loading…</div>}>
      <TradeInner />
    </Suspense>
  );
}
