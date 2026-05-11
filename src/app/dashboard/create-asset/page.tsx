"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { addAsset, addTransaction, setUserBalance } from "@/lib/storage";
import {
  currentBlockHeight,
  generateContractAddress,
  generateNodeHash,
  shortHash,
} from "@/lib/blockchain";
import { useToast } from "@/components/Toast";
import { Modal } from "@/components/Modal";

const ASSET_TYPES = [
  "Real Estate",
  "Commodity",
  "Fine Art",
  "Equity",
  "Debt Instrument",
  "Intellectual Property",
  "Carbon Credit",
  "Other",
];

export default function CreateAssetPage() {
  const { user } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const [contractTitle, setContractTitle] = useState("");
  const [assetType, setAssetType] = useState(ASSET_TYPES[0]);
  const [symbol, setSymbol] = useState("");
  const [totalTokens, setTotalTokens] = useState("");
  const [description, setDescription] = useState("");

  const [reviewOpen, setReviewOpen] = useState(false);
  const [minting, setMinting] = useState(false);
  const [success, setSuccess] = useState<{
    assetId: string;
    nodeHash: string;
    contractAddress: string;
  } | null>(null);

  if (!user) return null;

  const totalNumber = Number(totalTokens.replace(/,/g, ""));

  function openReview(e: React.FormEvent) {
    e.preventDefault();
    if (!contractTitle.trim()) return toast("Please enter a contract title", "error");
    if (!symbol.trim() || symbol.length < 2 || symbol.length > 6)
      return toast("Symbol must be 2-6 characters", "error");
    if (!Number.isFinite(totalNumber) || totalNumber <= 0)
      return toast("Total tokens must be a positive number", "error");
    setReviewOpen(true);
  }

  function confirmMint() {
    if (!user) return;
    setMinting(true);
    setTimeout(() => {
      const id = "a_" + Math.random().toString(36).slice(2, 10);
      const contractAddress = generateContractAddress();
      const now = Date.now();
      addAsset({
        id,
        contractTitle: contractTitle.trim(),
        assetType,
        symbol: symbol.toUpperCase().trim(),
        totalTokens: totalNumber,
        description: description.trim() || undefined,
        creatorId: user.id,
        contractAddress,
        createdAt: now,
      });
      setUserBalance(user.id, id, totalNumber);
      const nodeHash = generateNodeHash();
      addTransaction({
        id: "tx_" + Math.random().toString(36).slice(2, 10),
        senderId: user.id,
        receiverId: user.id,
        assetId: id,
        amount: totalNumber,
        memo: `Initial mint - ${contractTitle.trim()}`,
        nodeHash,
        blockHeight: currentBlockHeight(),
        timestamp: now,
        type: "mint",
      });
      setSuccess({ assetId: id, nodeHash, contractAddress });
      setReviewOpen(false);
      setMinting(false);
      toast("Asset minted successfully", "success");
    }, 900);
  }

  if (success) {
    return (
      <div className="max-w-xl mx-auto">
        <div className="card p-7 fade-in text-center">
          <div
            className="w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-4"
            style={{ background: "rgba(52,211,153,0.15)", color: "#34D399" }}
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h1 className="text-xl font-semibold">Asset minted on-chain</h1>
          <p className="text-muted text-sm mt-2">
            <span className="mono">{formatTokens(totalNumber)}</span> tokens of{" "}
            <strong className="text-white">{contractTitle}</strong> have been credited to your
            account.
          </p>

          <div className="card p-4 mt-5 text-left text-sm space-y-2">
            <Row label="Contract address" value={success.contractAddress} mono />
            <Row label="Node hash" value={shortHash(success.nodeHash, 12, 12)} mono />
            <Row label="Symbol" value={symbol.toUpperCase()} mono />
            <Row label="Type" value={assetType} />
          </div>

          <div className="flex gap-2 mt-5 justify-center">
            <button onClick={() => router.push("/dashboard")} className="btn btn-primary">
              Back to dashboard
            </button>
            <button
              onClick={() => router.push(`/dashboard/send?asset=${success.assetId}`)}
              className="btn btn-secondary"
            >
              Send tokens
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">Create a tokenized asset</h1>
      <p className="text-muted text-sm mt-1">
        Mint a new asset on the BSV ledger. Tokens are credited to your account on creation.
      </p>

      <form onSubmit={openReview} className="card p-6 mt-6 space-y-4">
        <div>
          <label className="label">Contract title</label>
          <input
            className="input"
            value={contractTitle}
            onChange={(e) => setContractTitle(e.target.value)}
            required
            placeholder="e.g. Mumbai Sky Tower – Floor 14"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="label">Asset type</label>
            <select
              className="select"
              value={assetType}
              onChange={(e) => setAssetType(e.target.value)}
            >
              {ASSET_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Symbol (2-6 chars)</label>
            <input
              className="input mono uppercase"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
              required
              maxLength={6}
              placeholder="MST14"
            />
          </div>
        </div>

        <div>
          <label className="label">Total tokens to mint</label>
          <input
            className="input mono"
            value={totalTokens}
            onChange={(e) => setTotalTokens(e.target.value)}
            required
            inputMode="numeric"
            placeholder="10000"
          />
          <div className="text-xs text-muted mt-1">
            Defines fractional ownership. e.g. 10,000 tokens = 0.01% each.
          </div>
        </div>

        <div>
          <label className="label">Description (optional)</label>
          <textarea
            className="textarea"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Asset details that buyers should know about…"
          />
        </div>

        <button type="submit" className="btn btn-primary w-full">
          Review & mint →
        </button>
      </form>

      <Modal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="Confirm mint"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setReviewOpen(false)}
              disabled={minting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={confirmMint}
              disabled={minting}
            >
              {minting ? "Minting…" : "Mint asset"}
            </button>
          </>
        }
      >
        <div className="space-y-3 text-sm">
          <p className="text-muted">
            You&rsquo;re about to invoke the smart contract and mint{" "}
            <strong className="text-white">{formatTokens(totalNumber)}</strong> tokens of{" "}
            <strong className="text-white">{contractTitle}</strong>. Tokens will be credited
            to your account.
          </p>
          <div className="card p-4 space-y-2">
            <Row label="Title" value={contractTitle} />
            <Row label="Type" value={assetType} />
            <Row label="Symbol" value={symbol.toUpperCase()} mono />
            <Row label="Total tokens" value={formatTokens(totalNumber)} mono />
          </div>
        </div>
      </Modal>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-sm gap-3">
      <span className="text-muted">{label}</span>
      <span className={`text-right break-all ${mono ? "mono" : ""}`}>{value}</span>
    </div>
  );
}

function formatTokens(n: number) {
  if (!Number.isFinite(n)) return "0";
  return n.toLocaleString();
}
