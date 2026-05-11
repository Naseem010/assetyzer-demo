"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  addPaymentRequest,
  addTransaction,
  adjustBalance,
  findAssetById,
  findUserByPaymail,
  getUserHoldings,
} from "@/lib/storage";
import { Asset } from "@/lib/types";
import {
  currentBlockHeight,
  explorerUrl,
  generateNodeHash,
  shortHash,
} from "@/lib/blockchain";
import { useToast } from "@/components/Toast";
import { Modal } from "@/components/Modal";
import { formatNumber } from "@/lib/format";
import Link from "next/link";

function SendInner() {
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const preselectedAsset = params.get("asset");

  const [holdings, setHoldings] = useState<{ asset: Asset; amount: number }[]>([]);
  const [assetId, setAssetId] = useState<string>(preselectedAsset ?? "");
  const [paymail, setPaymail] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [mode, setMode] = useState<"send" | "request">("send");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    nodeHash: string;
    blockHeight: number;
    type: "send" | "request";
  } | null>(null);

  useEffect(() => {
    if (!user) return;
    const h = getUserHoldings(user.id);
    setHoldings(h);
    if (!assetId && h.length > 0) setAssetId(h[0].asset.id);
  }, [user, assetId]);

  const selectedAsset = useMemo(
    () => (assetId ? findAssetById(assetId) : null),
    [assetId]
  );
  const balance = useMemo(
    () => holdings.find((h) => h.asset.id === assetId)?.amount ?? 0,
    [holdings, assetId]
  );

  if (!user) return null;

  function openReview(e: React.FormEvent) {
    e.preventDefault();
    if (!assetId) return toast("Pick an asset", "error");
    if (!paymail.trim()) return toast("Recipient paymail is required", "error");
    if (paymail.trim().toLowerCase() === user!.paymail.toLowerCase())
      return toast("You can't transfer to your own paymail", "error");
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt <= 0)
      return toast("Amount must be greater than zero", "error");
    if (mode === "send" && amt > balance)
      return toast("Insufficient balance", "error");
    if (!memo.trim()) return toast("Memo is required", "error");
    const recipient = findUserByPaymail(paymail.trim());
    if (!recipient) return toast("Recipient paymail not found on Assetyzer", "error");
    setReviewOpen(true);
  }

  function confirm() {
    if (!user || !selectedAsset) return;
    setSubmitting(true);
    setTimeout(() => {
      const amt = Number(amount);
      const recipient = findUserByPaymail(paymail.trim())!;
      const now = Date.now();
      if (mode === "send") {
        const nodeHash = generateNodeHash();
        const blockHeight = currentBlockHeight();
        adjustBalance(user.id, selectedAsset.id, -amt);
        adjustBalance(recipient.id, selectedAsset.id, amt);
        addTransaction({
          id: "tx_" + Math.random().toString(36).slice(2, 10),
          senderId: user.id,
          receiverId: recipient.id,
          assetId: selectedAsset.id,
          amount: amt,
          memo: memo.trim(),
          nodeHash,
          blockHeight,
          timestamp: now,
          type: "transfer",
        });
        setResult({ nodeHash, blockHeight, type: "send" });
      } else {
        // payment request
        addPaymentRequest({
          id: "pr_" + Math.random().toString(36).slice(2, 10),
          fromUserId: user.id,
          toPaymail: recipient.paymail,
          assetId: selectedAsset.id,
          amount: amt,
          memo: memo.trim(),
          status: "pending",
          createdAt: now,
        });
        setResult({ nodeHash: "", blockHeight: 0, type: "request" });
      }
      setReviewOpen(false);
      setSubmitting(false);
      toast(
        mode === "send"
          ? "Transfer broadcast to the network"
          : "Payment request sent",
        "success"
      );
    }, 1000);
  }

  if (result) {
    return (
      <div className="max-w-xl mx-auto">
        <div className="card p-7 text-center fade-in">
          <div
            className="w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-4"
            style={{ background: "rgba(52,211,153,0.15)", color: "#34D399" }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold">
            {result.type === "send" ? "Transfer confirmed" : "Payment request sent"}
          </h1>
          <p className="text-muted text-sm mt-2">
            {result.type === "send"
              ? `${formatNumber(Number(amount))} ${selectedAsset?.symbol} sent to ${paymail}`
              : `${paymail} will see your request and can respond from their dashboard.`}
          </p>
          {result.type === "send" ? (
            <div className="card p-4 mt-5 text-left text-sm space-y-2">
              <Row label="Node hash" value={shortHash(result.nodeHash, 12, 12)} mono />
              <Row label="Block height" value={result.blockHeight.toLocaleString()} mono />
              <Row label="Recipient" value={paymail} mono />
              <Row label="Memo" value={memo} />
              <div className="pt-2">
                <a
                  href={explorerUrl(result.nodeHash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--accent)] text-xs"
                >
                  View on Whatsonchain ↗
                </a>
              </div>
            </div>
          ) : null}

          <div className="flex gap-2 justify-center mt-5">
            <button
              onClick={() => {
                setResult(null);
                setAmount("");
                setMemo("");
              }}
              className="btn btn-secondary"
            >
              Send another
            </button>
            <Link href="/dashboard" className="btn btn-primary">
              Back to dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">
        {mode === "send" ? "Send tokens" : "Request payment"}
      </h1>
      <p className="text-muted text-sm mt-1">
        Move tokens peer-to-peer using a paymail address. Every transfer creates a new
        immutable node on the BSV ledger.
      </p>

      <div className="flex gap-2 mt-4">
        <button
          onClick={() => setMode("send")}
          className={`btn ${mode === "send" ? "btn-primary" : "btn-secondary"} text-sm`}
        >
          Send
        </button>
        <button
          onClick={() => setMode("request")}
          className={`btn ${mode === "request" ? "btn-primary" : "btn-secondary"} text-sm`}
        >
          Request
        </button>
      </div>

      <form onSubmit={openReview} className="card p-6 mt-5 space-y-4">
        <div>
          <label className="label">Asset</label>
          {holdings.length === 0 ? (
            <div className="text-sm text-muted">
              You don&rsquo;t hold any tokens yet.{" "}
              <Link href="/dashboard/create-asset" className="text-[var(--primary)]">
                Mint one first
              </Link>
              .
            </div>
          ) : (
            <select
              className="select"
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              required
            >
              {holdings.map((h) => (
                <option key={h.asset.id} value={h.asset.id}>
                  {h.asset.contractTitle} ({h.asset.symbol}) — bal {formatNumber(h.amount)}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label className="label">Recipient paymail</label>
          <input
            className="input mono"
            value={paymail}
            onChange={(e) => setPaymail(e.target.value)}
            required
            placeholder="bob@assetyzer.io"
          />
          <div className="text-xs text-muted mt-1">
            Try <span className="mono">alice@assetyzer.io</span>,{" "}
            <span className="mono">bob@assetyzer.io</span>, or{" "}
            <span className="mono">carol@assetyzer.io</span>
          </div>
        </div>

        <div>
          <label className="label">Amount</label>
          <div className="flex gap-2">
            <input
              className="input mono"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              inputMode="decimal"
              placeholder="100"
            />
            {mode === "send" && balance > 0 ? (
              <button
                type="button"
                onClick={() => setAmount(String(balance))}
                className="btn btn-secondary"
              >
                Max
              </button>
            ) : null}
          </div>
          {mode === "send" ? (
            <div className="text-xs text-muted mt-1">
              Available: <span className="mono">{formatNumber(balance)}</span>{" "}
              {selectedAsset?.symbol ?? ""}
            </div>
          ) : null}
        </div>

        <div>
          <label className="label">Memo</label>
          <input
            className="input"
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            required
            placeholder="Reason for transfer"
          />
        </div>

        <button type="submit" className="btn btn-primary w-full" disabled={holdings.length === 0}>
          Review {mode === "send" ? "transfer" : "request"} →
        </button>
      </form>

      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title={`Confirm ${mode === "send" ? "transfer" : "payment request"}`}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setReviewOpen(false)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={confirm}
              disabled={submitting}
            >
              {submitting
                ? "Broadcasting…"
                : mode === "send"
                ? "Send now"
                : "Send request"}
            </button>
          </>
        }
      >
        <div className="space-y-3 text-sm">
          <div className="card p-4 space-y-2">
            <Row label="Asset" value={selectedAsset?.contractTitle ?? "—"} />
            <Row
              label="Amount"
              value={`${formatNumber(Number(amount))} ${selectedAsset?.symbol ?? ""}`}
              mono
            />
            <Row label="Recipient" value={paymail} mono />
            <Row label="Memo" value={memo} />
            <Row
              label="Action"
              value={mode === "send" ? "Peer-to-peer transfer" : "Payment request"}
            />
          </div>
          <div className="text-xs text-muted">
            {mode === "send"
              ? "Confirming will create a new immutable node on the BSV ledger and update both balances. This cannot be reversed."
              : "Confirming will deliver a payment request to the recipient. They can pay or decline from their requests page."}
          </div>
        </div>
      </Modal>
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

export default function SendPage() {
  return (
    <Suspense fallback={<div className="text-muted text-sm">Loading…</div>}>
      <SendInner />
    </Suspense>
  );
}
