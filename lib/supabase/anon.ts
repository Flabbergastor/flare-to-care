import type { SupabaseClient } from "@supabase/supabase-js"

export async function ensureAnonUserId(
  supabase: SupabaseClient
): Promise<string | null> {
  const { data: sessionData } = await supabase.auth.getSession()
  if (sessionData.session?.user?.id) return sessionData.session.user.id

  const { data, error } = await supabase.auth.signInAnonymously()
  if (error || !data.user?.id) {
    const msg = (error?.message ?? "Anonymous sign-in failed.").trim()
    const msgLower = msg.toLowerCase()
    if (
      msgLower.includes("anonymous sign-ins are disabled") ||
      msgLower.includes("signups not allowed for this instance") ||
      msgLower.includes("signup is disabled")
    ) {
      return null
    }
    throw new Error(msg)
  }
  return data.user.id
}
