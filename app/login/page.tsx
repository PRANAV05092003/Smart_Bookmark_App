"use client";

import { useState, useTransition } from "react";
import { createSupabaseClient } from "@/lib/supabaseClient";

export default function LoginPage() {
  const supabase = createSupabaseClient();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const handleLogin = () => {
    setError(null);
    startTransition(async () => {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${origin}/auth/callback`
        }
      });
      if (error) {
        setError(error.message);
      }
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-black/40 backdrop-blur">
        <h1 className="text-2xl font-semibold text-slate-50">
          Smart Bookmark App
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Sign in with Google to manage your personal bookmarks in real time.
        </p>

        <button
          type="button"
          onClick={handleLogin}
          disabled={isPending}
          className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-medium text-white shadow-md shadow-brand-900/40 transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Redirecting..." : "Continue with Google"}
        </button>

        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

        <p className="mt-6 text-xs text-slate-500">
          By signing in, you agree to store your bookmarks securely with
          Supabase. You can sign out at any time.
        </p>
      </div>
    </div>
  );
}

