"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { upsertUser } from "@/lib/storage";
import { useToast } from "@/components/Toast";

const BUSINESS_TYPES = [
  "Real Estate",
  "Investment Firm",
  "Commodities",
  "Art & Collectibles",
  "Private Equity",
  "Sole Proprietor",
  "Other",
];

export default function KYBPage() {
  const { user, loading, refresh } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState(BUSINESS_TYPES[0]);
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [country, setCountry] = useState("");
  const [address, setAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/auth/login");
    if (!loading && user?.kybStatus) router.replace("/dashboard");
  }, [user, loading, router]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setTimeout(() => {
      upsertUser({
        ...user,
        kybStatus: true,
        kybDetails: {
          businessName: businessName.trim(),
          businessType,
          registrationNumber: registrationNumber.trim(),
          country: country.trim(),
          address: address.trim(),
        },
      });
      refresh();
      toast("KYB verified! Welcome to Assetyzer.", "success");
      router.push("/dashboard");
    }, 700);
  }

  if (!user) return <div className="card p-7">Loading…</div>;

  return (
    <div className="card p-7 fade-in">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">KYB verification</h1>
          <p className="text-muted text-sm mt-1">
            Provide your business details to unlock minting and trading.
          </p>
        </div>
        <span className="chip chip-warning">Pending</span>
      </div>

      <form onSubmit={submit} className="space-y-4 mt-2">
        <div>
          <label className="label">Business name</label>
          <input
            className="input"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            required
            placeholder="Acme Holdings LLP"
          />
        </div>
        <div>
          <label className="label">Business type</label>
          <select
            className="select"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
          >
            {BUSINESS_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Registration number</label>
          <input
            className="input mono"
            value={registrationNumber}
            onChange={(e) => setRegistrationNumber(e.target.value)}
            required
            placeholder="REG-2026-019283"
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="label">Country</label>
            <input
              className="input"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              required
              placeholder="India"
            />
          </div>
          <div>
            <label className="label">Registered address</label>
            <input
              className="input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
              placeholder="Sector 62, Noida"
            />
          </div>
        </div>

        <div className="text-xs text-muted">
          By submitting, you confirm the details above are accurate. In production this
          would be verified against authoritative business registries.
        </div>

        <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
          {submitting ? "Submitting…" : "Submit & continue"}
        </button>
      </form>
    </div>
  );
}
