"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { findUserByEmail, upsertUser } from "@/lib/storage";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/Toast";

function VerifyInner() {
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const router = useRouter();
  const toast = useToast();
  const { loginAs } = useAuth();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  function verify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const user = findUserByEmail(email);
      if (!user) {
        toast("Account not found", "error");
        setLoading(false);
        return;
      }
      // MVP: accept any 4+ digit code, or the literal "123456"
      if (!/^\d{4,}$/.test(code)) {
        toast("Enter a 4-6 digit code (try 123456)", "error");
        setLoading(false);
        return;
      }
      upsertUser({ ...user, emailVerified: true });
      loginAs(user.id);
      toast("Email verified!", "success");
      router.push("/auth/kyb");
    }, 500);
  }

  return (
    <div className="card p-7 fade-in">
      <h1 className="text-2xl font-semibold tracking-tight">Verify your email</h1>
      <p className="text-muted text-sm mt-1">
        We sent a verification code to{" "}
        <span className="text-white mono">{email || "your email"}</span>. Enter it below to
        continue.
      </p>

      <div className="mt-4 px-4 py-3 rounded-lg bg-[var(--primary-soft)] text-sm text-[var(--accent)] border border-[var(--border)]">
        Demo code: <span className="mono font-semibold">123456</span>
      </div>

      <form onSubmit={verify} className="mt-5 space-y-4">
        <div>
          <label className="label">Verification code</label>
          <input
            inputMode="numeric"
            className="input mono text-center text-xl tracking-[0.5em]"
            placeholder="• • • • • •"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ""))}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? "Verifying…" : "Verify & continue"}
        </button>
      </form>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="card p-7">Loading…</div>}>
      <VerifyInner />
    </Suspense>
  );
}
