"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/Toast";

export default function ReceivePage() {
  const { user } = useAuth();
  const toast = useToast();
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    if (!user) return;
    QRCode.toDataURL(user.paymail, {
      errorCorrectionLevel: "M",
      width: 320,
      margin: 1,
      color: { dark: "#0A0B14", light: "#FFFFFF" },
    })
      .then(setDataUrl)
      .catch(() => setDataUrl(""));
  }, [user]);

  if (!user) return null;

  function copy() {
    navigator.clipboard.writeText(user!.paymail).then(() => toast("Paymail copied", "success"));
  }

  function shareWhatsApp() {
    const text = encodeURIComponent(
      `Send tokens to me on Assetyzer: ${user!.paymail}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank");
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold tracking-tight">Receive tokens</h1>
      <p className="text-muted text-sm mt-1">
        Share your paymail or QR code with the sender. They&rsquo;ll use it on the Send
        screen.
      </p>

      <div className="card p-7 mt-6 fade-in flex flex-col items-center text-center">
        <div className="bg-white p-3 rounded-xl shadow-lg">
          {dataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={dataUrl} alt="Paymail QR code" width={260} height={260} />
          ) : (
            <div className="w-[260px] h-[260px] flex items-center justify-center text-muted text-sm">
              Generating…
            </div>
          )}
        </div>

        <div className="mt-5">
          <div className="text-xs text-muted uppercase tracking-wider">Your paymail</div>
          <div className="mono text-lg mt-1 break-all">{user.paymail}</div>
        </div>

        <div className="flex flex-wrap gap-2 mt-5 justify-center">
          <button onClick={copy} className="btn btn-primary">
            Copy paymail
          </button>
          <button onClick={shareWhatsApp} className="btn btn-secondary">
            Share via WhatsApp
          </button>
          {dataUrl ? (
            <a href={dataUrl} download="assetyzer-paymail.png" className="btn btn-secondary">
              Download QR
            </a>
          ) : null}
        </div>
      </div>

      <div className="card p-5 mt-5">
        <div className="text-sm font-medium">How it works</div>
        <ol className="text-sm text-muted mt-3 space-y-2 list-decimal pl-5">
          <li>
            Share your paymail or QR with the sender. They scan or paste it into their Send
            screen.
          </li>
          <li>The sender chooses the token, amount and memo, then confirms.</li>
          <li>
            A new immutable node is created on the BSV ledger. Both balances update instantly.
          </li>
          <li>You can view the transaction in your Transactions tab.</li>
        </ol>
      </div>
    </div>
  );
}
