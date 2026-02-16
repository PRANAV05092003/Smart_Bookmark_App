"use client";

import { createSupabaseClient } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export function Navbar() {
  const supabase = createSupabaseClient();
  const router = useRouter();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500 text-sm font-semibold text-white">
            SB
          </span>
          <span className="text-sm font-medium text-slate-100">
            Smart Bookmark App
          </span>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}

