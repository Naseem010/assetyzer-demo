"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { findUserByEmail, upsertUser } from "@/lib/storage";
import { generatePaymail } from "@/lib/blockchain";
import { useToast } from "@/components/Toast";

export default function RegisterPage() {
  const router = useRouter();
  const toast = useToast();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      toast("Password must be at least 6 characters", "error");
      return;
    }
    if (password !== confirm) {
      toast("Passwords do not match", "error");
      return;
    }
    if (findUserByEmail(email.trim())) {
      toast("An account with that email already exists", "error");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const id = "u_" + Math.random().toString(36).slice(2, 10);
      upsertUser({
        id,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
        paymail: generatePaymail(firstName, lastName),
        emailVerified: false,
        kybStatus: false,
        createdAt: Date.now(),
      });
      toast("Verification email sent! Check your inbox.", "success");
      router.push(`/auth/verify?email=${encodeURIComponent(email.trim())}`);
    }, 500);
  }

  return (
    <div className="card p-7 fade-in">
      <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
      <p className="text-muted text-sm mt-1">
        Start tokenizing assets in under a minute.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div className="grid grid-cols-2 gap-3">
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

        <div>
          <label className="label">Email</label>
          <input
            type="email"
            className="input"
            placeholder="you@business.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </div>
        <div>
          <label className="label">Password</label>
          <input
            type="password"
            className="input"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
        </div>
        <div>
          <label className="label">Confirm password</label>
          <input
            type="password"
            className="input"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            autoComplete="new-password"
          />
        </div>

        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>

      <div className="text-sm text-muted mt-6 text-center">
        Already have an account?{" "}
        <Link href="/auth/login" className="text-[var(--primary)] font-medium">
          Sign in
        </Link>
      </div>
    </div>
  );
}
