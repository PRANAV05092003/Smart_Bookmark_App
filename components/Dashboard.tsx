"use client";

import { useEffect, useState } from "react";
import type { Database } from "@/lib/database.types";
import { createSupabaseClient } from "@/lib/supabaseClient";
import { AddBookmarkForm } from "./AddBookmarkForm";
import { BookmarkList } from "./BookmarkList";

type Bookmark = Database["public"]["Tables"]["bookmarks"]["Row"];

interface DashboardProps {
  initialBookmarks: Bookmark[];
  userId: string;
}

export function Dashboard({ initialBookmarks, userId }: DashboardProps) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks);

  const handleAdd = (bookmark: Bookmark) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.id === bookmark.id);
      if (exists) return prev;
      return [bookmark, ...prev];
    });
  };

  const handleDeleteLocal = (id: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  };

  useEffect(() => {
    const supabase = createSupabaseClient();

    const channel = supabase
      .channel("bookmarks-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "bookmarks" },
        (payload) => {
          const newBookmark = payload.new as Bookmark;
          if (newBookmark.user_id === userId) {
            handleAdd(newBookmark);
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "bookmarks" },
        (payload) => {
          const oldBookmark = payload.old as Bookmark;
          if (oldBookmark.user_id === userId) {
            handleDeleteLocal(oldBookmark.id);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-black/30">
        <h2 className="text-lg font-semibold text-slate-50">Add a bookmark</h2>
        <p className="mt-1 text-xs text-slate-400">
          Store links you care about and access them from anywhere.
        </p>

        <div className="mt-4">
          <AddBookmarkForm onCreated={handleAdd} />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg shadow-black/30">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-50">
            Your bookmarks
          </h2>
          <span className="text-xs text-slate-500">
            {bookmarks.length} saved
          </span>
        </div>

        <div className="mt-4">
          <BookmarkList bookmarks={bookmarks} onDeleted={handleDeleteLocal} />
        </div>
      </section>
    </div>
  );
}

