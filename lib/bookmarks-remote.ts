import type { SupabaseClient } from "@supabase/supabase-js"
import type { Restroom } from "@/types"
import type { BookmarkSnapshot } from "@/lib/bookmarks"
import { notifyBookmarksChanged } from "@/lib/bookmarks"

type SavedRow = {
  user_id: string
  refuge_restroom_id: number
  snapshot: BookmarkSnapshot
  saved_at: string
}

export function snapshotFromRestroom(restroom: Restroom): BookmarkSnapshot {
  const savedAt = new Date().toISOString()
  return {
    id: restroom.id,
    name: restroom.name,
    street: restroom.street,
    city: restroom.city,
    state: restroom.state,
    latitude: restroom.latitude,
    longitude: restroom.longitude,
    savedAt,
  }
}

export function rowToSnapshot(row: SavedRow): BookmarkSnapshot {
  const s = row.snapshot
  return {
    ...s,
    id: row.refuge_restroom_id,
    savedAt: row.saved_at || s.savedAt,
  }
}

export async function listCloudBookmarks(
  supabase: SupabaseClient
): Promise<BookmarkSnapshot[]> {
  const { data, error } = await supabase
    .from("saved_restrooms")
    .select("refuge_restroom_id,snapshot,saved_at")
    .order("saved_at", { ascending: false })

  if (error || !data) return []
  return (data as SavedRow[]).map(rowToSnapshot)
}

export async function isCloudBookmarked(
  supabase: SupabaseClient,
  refugeRestroomId: number
): Promise<boolean> {
  const { count, error } = await supabase
    .from("saved_restrooms")
    .select("id", { count: "exact", head: true })
    .eq("refuge_restroom_id", refugeRestroomId)

  return !error && (count ?? 0) > 0
}

export async function toggleCloudBookmark(
  supabase: SupabaseClient,
  userId: string,
  restroom: Restroom
): Promise<boolean> {
  const rid = restroom.id
  const { data: exists } = await supabase
    .from("saved_restrooms")
    .select("id")
    .eq("refuge_restroom_id", rid)
    .maybeSingle()

  if (exists) {
    await supabase
      .from("saved_restrooms")
      .delete()
      .eq("refuge_restroom_id", rid)
    notifyBookmarksChanged()
    return false
  }

  const snapshot = snapshotFromRestroom(restroom)
  const { error } = await supabase.from("saved_restrooms").upsert(
    {
      user_id: userId,
      refuge_restroom_id: rid,
      snapshot,
    },
    { onConflict: "user_id,refuge_restroom_id" }
  )

  if (error) throw new Error(error.message)
  notifyBookmarksChanged()
  return true
}

export async function removeCloudBookmarkByRefugeId(
  supabase: SupabaseClient,
  refugeRestroomId: number
): Promise<void> {
  await supabase
    .from("saved_restrooms")
    .delete()
    .eq("refuge_restroom_id", refugeRestroomId)
  notifyBookmarksChanged()
}
