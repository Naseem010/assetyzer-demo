"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  addTransaction,
  adjustBalance,
  findAssetById,
  findUserById,
  getPaymentRequests,
  getUserBalance,
  updatePaymentRequest,
} from "@/lib/storage";
import { PaymentRequest } from "@/lib/types";
import { useToast } from "@/components/Toast";
import { formatNumber, relativeTime } from "@/lib/format";
import { currentBlockHeight, generateNodeHash } from "@/lib/blockchain";

export default function RequestsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [tab, setTab] = useState<"incoming" | "sent">("incoming");

  function refresh() {
    setRequests(getPaymentRequests());
  }

  useEffect(() => {
    refresh();
  }, []);

  if (!user) return null;

  const sent = requests.filter((r) => r.fromUserId === user.id);
  const incoming = requests.filter(
    (r) => r.toPaymail.toLowerCase() === user.paymail.toLowerCase()
  );

  function pay(r: PaymentRequest) {
    const asset = findAssetById(r.assetId);
    const from = findUserById(r.fromUserId);
    if (!asset || !from) return;
    const myBal = getUserBalance(user!.id, r.assetId);
    if (myBal < r.amount) {
      toast(`Insufficient ${asset.symbol} balance`, "error");
      return;
    }
    adjustBalance(user!.id, r.assetId, -r.amount);
    adjustBalance(from.id, r.assetId, r.amount);
    addTransaction({
      id: "tx_" + Math.random().toString(36).slice(2, 10),
      senderId: user!.id,
      receiverId: from.id,
      assetId: r.assetId,
      amount: r.amount,
      memo: `Paid request: ${r.memo}`,
      nodeHash: generateNodeHash(),
      blockHeight: currentBlockHeight(),
      timestamp: Date.now(),
      type: "transfer",
    });
    updatePaymentRequest(r.id, { status: "paid" });
    toast("Payment request settled on-chain", "success");
    refresh();
  }

  function decline(r: PaymentRequest) {
    updatePaymentRequest(r.id, { status: "declined" });
    toast("Request declined", "info");
    refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Payment requests</h1>
          <p className="text-muted text-sm mt-1">
            Send a request to another user, or settle requests sent to you.
          </p>
        </div>
        <Link href="/dashboard/send" className="btn btn-primary">
          + New request
        </Link>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setTab("incoming")}
          className={`btn ${tab === "incoming" ? "btn-primary" : "btn-secondary"} text-sm`}
        >
          Incoming ({incoming.length})
        </button>
        <button
          onClick={() => setTab("sent")}
          className={`btn ${tab === "sent" ? "btn-primary" : "btn-secondary"} text-sm`}
        >
          Sent ({sent.length})
        </button>
      </div>

      <div className="space-y-3">
        {(tab === "incoming" ? incoming : sent).length === 0 ? (
          <div className="card p-6 text-muted text-sm text-center">
            {tab === "incoming"
              ? "No payment requests for you right now."
              : "You haven't sent any payment requests."}
          </div>
        ) : (
          (tab === "incoming" ? incoming : sent).map((r) => (
            <RequestCard
              key={r.id}
              req={r}
              view={tab}
              onPay={() => pay(r)}
              onDecline={() => decline(r)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function RequestCard({
  req,
  view,
  onPay,
  onDecline,
}: {
  req: PaymentRequest;
  view: "incoming" | "sent";
  onPay: () => void;
  onDecline: () => void;
}) {
  const asset = findAssetById(req.assetId);
  const from = findUserById(req.fromUserId);
  const chip =
    req.status === "pending" ? (
      <span className="chip chip-warning">Pending</span>
    ) : req.status === "paid" ? (
      <span className="chip chip-success">Paid</span>
    ) : (
      <span className="chip chip-danger">Declined</span>
    );

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <div className="text-xs text-muted">
            {view === "incoming"
              ? `From ${from?.firstName ?? ""} ${from?.lastName ?? ""} (${from?.paymail})`
              : `To ${req.toPaymail}`}{" "}
            · {relativeTime(req.createdAt)}
          </div>
          <div className="text-lg font-semibold mt-1 mono">
            {formatNumber(req.amount)} {asset?.symbol}
          </div>
          <div className="text-sm text-muted mt-0.5">{asset?.contractTitle}</div>
          {req.memo ? <div className="text-sm mt-2">&ldquo;{req.memo}&rdquo;</div> : null}
        </div>
        {chip}
      </div>

      {view === "incoming" && req.status === "pending" ? (
        <div className="flex gap-2 mt-4">
          <button onClick={onPay} className="btn btn-primary text-sm py-1.5">
            Pay {formatNumber(req.amount)} {asset?.symbol}
          </button>
          <button onClick={onDecline} className="btn btn-danger text-sm py-1.5">
            Decline
          </button>
        </div>
      ) : null}
    </div>
  );
}
