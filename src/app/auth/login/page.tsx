"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { findUserByEmail } from "@/lib/storage";
import { useToast } from "@/components/Toast";

export default function LoginPage() {
  const { loginAs } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const user = findUserByEmail(email.trim());
      if (!user) {
        toast("No account found for that email", "error");
        setLoading(false);
        return;
      }
      if (user.password !== password) {
        toast("Invalid credentials", "error");
        setLoading(false);
        return;
      }
      if (!user.emailVerified) {
        toast("Please verify your email first", "error");
        router.push(`/auth/verify?email=${encodeURIComponent(user.email)}`);
        setLoading(false);
        return;
      }
      loginAs(user.id);
      toast(`Welcome back, ${user.firstName}`, "success");
      if (!user.kybStatus) router.push("/auth/kyb");
      else router.push("/dashboard");
    }, 350);
  }

  function quickLogin(demoEmail: string) {
    setEmail(demoEmail);
    setPassword("password");
  }

  return (
    <div className="card p-7 fade-in">
      <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
      <p className="text-muted text-sm mt-1">Log in to manage your tokenized assets.</p>

      <form onSubmit={submit} className="mt-6 space-y-4">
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
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="divider my-6" />

      <div className="text-xs text-muted mb-2">Quick login (demo)</div>
      <div className="flex flex-wrap gap-2">
        {["alice@demo.io", "bob@demo.io", "carol@demo.io"].map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => quickLogin(e)}
            className="chip hover:border-[var(--primary)]"
          >
            {e}
          </button>
        ))}
      </div>

      <div className="text-sm text-muted mt-6 text-center">
        New here?{" "}
        <Link href="/auth/register" className="text-[var(--primary)] font-medium">
          Create an account
        </Link>
      </div>
    </div>
  );
}
