"use client";

import { createSupabaseClient } from "@/lib/supabaseClient";
import type { Database } from "@/lib/database.types";

type Bookmark = Database["public"]["Tables"]["bookmarks"]["Row"];

interface BookmarkListProps {
  bookmarks: Bookmark[];
  onDeleted: (id: string) => void;
}

export function BookmarkList({ bookmarks, onDeleted }: BookmarkListProps) {
  const supabase = createSupabaseClient();

  const handleDelete = async (bookmark: Bookmark) => {
    await supabase.from("bookmarks").delete().eq("id", bookmark.id);
    onDeleted(bookmark.id);
  };

  if (bookmarks.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        No bookmarks yet. Add your first one above.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {bookmarks.map((bookmark) => (
        <li
          key={bookmark.id}
          className="group flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-sm shadow-sm shadow-black/30"
        >
          <div className="min-w-0 flex-1">
            <a
              href={bookmark.url}
              target="_blank"
              rel="noreferrer"
              className="block truncate text-slate-50 hover:underline"
            >
              {bookmark.title}
            </a>
            <p className="mt-0.5 truncate text-xs text-slate-500">
              {bookmark.url}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleDelete(bookmark)}
            className="ml-2 inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-700 bg-slate-900 text-[10px] font-medium text-slate-300 opacity-0 transition hover:border-red-500 hover:bg-red-600/20 hover:text-red-400 group-hover:opacity-100"
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}

