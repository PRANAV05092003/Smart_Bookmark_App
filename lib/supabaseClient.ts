"use client";

import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import type { Database } from "./database.types";

export function createSupabaseClient() {
  return createClientComponentClient<Database>();
}

