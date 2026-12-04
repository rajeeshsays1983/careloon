"use client";

import { FormEvent, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { BrandMark, BrandWordmark } from "@/components/Brand";
import {
  DEMO_CREDENTIALS,
  getStoredUser,
  login,
} from "@/lib/auth";
import { ensureDataLoaded } from "@/lib/client-store";
import {
  getTeamMembers,
  getTeamMembersServerSnapshot,
  subscribeToTeamMembers,
} from "@/lib/team";

export default function LoginPage() {
  const members = useSyncExternalStore(
    subscribeToTeamMembers,
    getTeamMembers,
    getTeamMembersServerSnapshot,
  );
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loginNames = members
    .filter((member) => member.approvalStatus === "approved" && member.role !== "admin")
    .map((member) => member.username || member.email.split("@")[0]);

  useEffect(() => {
    void ensureDataLoaded();
  }, []);

  useEffect(() => {
    // Full reload so no page state from the previous session is preserved.
    if (getStoredUser()) {
      window.location.replace("/dashboard");
    }
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await ensureDataLoaded();
      login(username, password, getTeamMembers());
      window.location.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-brand-soft via-background to-surface px-4 py-8 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col justify-center">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-[1.35rem] bg-brand-deep text-white shadow-lg shadow-brand-deep/15">
            <BrandMark className="h-9 w-9" title="CARELUNE Health" />
          </div>
          <BrandWordmark className="items-center text-lg text-brand-deep" descriptor />
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground">Welcome back</h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Sign in to the clinical rehabilitation workspace.
          </p>
        </div>

        <section className="rounded-3xl border border-border bg-surface p-6 shadow-[var(--shadow-raised)]">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-foreground">
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-border bg-white px-4 py-3 text-base text-foreground outline-none ring-brand/20 transition focus:border-brand focus:ring-4"
                placeholder="Enter your username"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-foreground">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-border bg-white px-4 py-3 text-base text-foreground outline-none ring-brand/20 transition focus:border-brand focus:ring-4"
                placeholder="Enter your password"
              />
            </div>

            {error ? (
              <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-brand px-4 py-3 text-base font-semibold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-5 rounded-xl bg-surface-raised px-4 py-3 text-xs leading-5 text-muted">
            <p>
              <span className="font-medium text-foreground">Admin:</span>{" "}
              {DEMO_CREDENTIALS.adminUsername} / {DEMO_CREDENTIALS.adminPassword}
            </p>
            <p>
              <span className="font-medium text-foreground">Staff:</span> use your email or name from
              Team onboarding / {DEMO_CREDENTIALS.staffPassword}
            </p>
            {loginNames.length > 0 ? (
              <p className="mt-1">
                <span className="font-medium text-foreground">Available usernames:</span>{" "}
                {loginNames.join(", ")}
              </p>
            ) : null}
            <p className="mt-1">Authentication is stored locally on this device.</p>
          </div>
        </section>

        <footer className="mt-7 flex flex-col items-center gap-2 text-center">
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted">
            CARELUNE Health · Clinical rehabilitation technology
          </p>
          <Link
            href="/brand"
            className="rounded-md text-xs font-medium text-brand underline decoration-brand/30 underline-offset-4 transition hover:text-brand-strong"
          >
            View the brand identity proposals
          </Link>
        </footer>
      </div>
    </main>
  );
}
