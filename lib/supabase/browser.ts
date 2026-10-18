"use client"

import type { SupabaseClient } from "@supabase/supabase-js"
import { createClient as createSupabaseClient } from "@supabase/supabase-js"
import { isSupabaseConfigured } from "./is-configured"

let browserClient: SupabaseClient | null | undefined

export function createClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null

  if (browserClient) return browserClient

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim()
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim()

  browserClient = createSupabaseClient(url, anon, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  })
  return browserClient
}
