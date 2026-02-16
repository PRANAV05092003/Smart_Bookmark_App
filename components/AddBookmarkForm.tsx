"use client";

import { useState, type FormEvent } from "react";
import { createSupabaseClient } from "@/lib/supabaseClient";
import type { Database } from "@/lib/database.types";

type Bookmark = Database["public"]["Tables"]["bookmarks"]["Row"];

interface AddBookmarkFormProps {
  onCreated: (bookmark: Bookmark) => void;
}

export function AddBookmarkForm({ onCreated }: AddBookmarkFormProps) {
  const supabase = createSupabaseClient();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !url.trim()) {
      setError("Both title and URL are required.");
      return;
    }

    try {
      setIsSubmitting(true);

      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) {
        setError("You must be logged in to add bookmarks.");
        return;
      }

      const { data, error } = await supabase
        .from("bookmarks")
        .insert({
          title: title.trim(),
          url: url.trim(),
          user_id: user.id
        })
        .select("*")
        .single();

      if (error) {
        setError(error.message);
        return;
      }

      if (data) {
        onCreated(data as Bookmark);
        setTitle("");
        setUrl("");
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong while adding the bookmark.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-3 md:grid-cols-[2fr,3fr]">
        <div className="space-y-1.5">
          <label
            htmlFor="title"
            className="block text-xs font-medium text-slate-300"
          >
            Title
          </label>
          <input
            id="title"
            type="text"
            autoComplete="off"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Next.js docs"
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 outline-none ring-brand-500/40 transition focus:border-brand-400 focus:ring-2"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="url"
            className="block text-xs font-medium text-slate-300"
          >
            URL
          </label>
          <input
            id="url"
            type="url"
            autoComplete="off"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 outline-none ring-brand-500/40 transition focus:border-brand-400 focus:ring-2"
          />
        </div>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center rounded-lg bg-brand-500 px-4 py-2 text-xs font-medium text-white shadow-md shadow-brand-900/50 transition hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : "Save bookmark"}
        </button>
      </div>
    </form>
  );
}

