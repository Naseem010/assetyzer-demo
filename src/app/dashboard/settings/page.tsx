"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { resetAll, upsertUser } from "@/lib/storage";
import { useToast } from "@/components/Toast";

export default function SettingsPage() {
  const { user, refresh, logout } = useAuth();
  const toast = useToast();
  const router = useRouter();

  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [oldPwd, setOldPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");

  if (!user) return null;

  function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    upsertUser({ ...user!, firstName: firstName.trim(), lastName: lastName.trim() });
    refresh();
    toast("Profile updated", "success");
  }

  function changePwd(e: React.FormEvent) {
    e.preventDefault();
    if (oldPwd !== user!.password) return toast("Current password incorrect", "error");
    if (newPwd.length < 6) return toast("New password too short", "error");
    upsertUser({ ...user!, password: newPwd });
    refresh();
    setOldPwd("");
    setNewPwd("");
    toast("Password changed", "success");
  }

  function reset() {
    if (!confirm("Reset all demo data? This will clear users, assets and transactions."))
      return;
    resetAll();
    logout();
    router.push("/");
    setTimeout(() => location.reload(), 100);
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-muted text-sm mt-1">
          Manage your account profile, password and demo data.
        </p>
      </div>

      <div className="card p-6">
        <h2 className="font-semibold mb-1">Profile</h2>
        <p className="text-muted text-xs mb-4">Update your name. Email and paymail are immutable.</p>
        <form onSubmit={saveProfile} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label">First name</label>
              <input
                className="input"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Last name</label>
              <input
                className="input"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="label">Email</label>
              <input className="input mono" value={user.email} disabled />
            </div>
            <div>
              <label className="label">Paymail</label>
              <input className="input mono" value={user.paymail} disabled />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">
            Save profile
          </button>
        </form>
      </div>

      <div className="card p-6">
        <h2 className="font-semibold mb-1">Change password</h2>
        <p className="text-muted text-xs mb-4">Use at least 6 characters.</p>
        <form onSubmit={changePwd} className="space-y-4">
          <div>
            <label className="label">Current password</label>
            <input
              type="password"
              className="input"
              value={oldPwd}
              onChange={(e) => setOldPwd(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">New password</label>
            <input
              type="password"
              className="input"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-secondary">
            Change password
          </button>
        </form>
      </div>

      <div className="card p-6">
        <h2 className="font-semibold mb-1">KYB details</h2>
        <p className="text-muted text-xs mb-4">Submitted at onboarding. Read-only in this MVP.</p>
        {user.kybDetails ? (
          <div className="space-y-1.5 text-sm">
            <Row label="Business name" value={user.kybDetails.businessName} />
            <Row label="Business type" value={user.kybDetails.businessType} />
            <Row label="Registration #" value={user.kybDetails.registrationNumber} mono />
            <Row label="Country" value={user.kybDetails.country} />
            <Row label="Address" value={user.kybDetails.address} />
          </div>
        ) : (
          <div className="text-muted text-sm">No KYB on file.</div>
        )}
      </div>

      <div className="card p-6 border-l-4 border-l-[var(--danger)]">
        <h2 className="font-semibold mb-1">Reset demo data</h2>
        <p className="text-muted text-xs mb-4">
          Wipes localStorage and resets seed users / assets / transactions. Useful to
          restart from scratch.
        </p>
        <button onClick={reset} className="btn btn-danger">
          Reset everything
        </button>
      </div>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-muted">{label}</span>
      <span className={`text-right ${mono ? "mono" : ""}`}>{value}</span>
    </div>
  );
}
