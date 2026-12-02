"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getStoredUser } from "@/lib/auth";

function subscribe() {
  return () => {};
}

export default function Home() {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  useEffect(() => {
    if (!mounted) return;
    window.location.replace(getStoredUser() ? "/dashboard" : "/login");
  }, [mounted]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-center">
      <p className="text-sm text-slate-600">
        {mounted ? "Opening your dashboard..." : "Loading..."}
      </p>
    </main>
  );
}
