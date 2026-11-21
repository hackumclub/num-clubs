// Browser upload helper for the `club-media` bucket. Rules: supabase/migrations/*_club_data.sql (storage section)
import { createClient } from "@/lib/supabase/client";
import { compressImage, type ImagePreset } from "@/lib/images/compress";
import { CLUB_MEDIA_BUCKET, FOLDER, type ClubImageKind } from "./paths";

const PRESET: Record<ClubImageKind, ImagePreset> = { logo: "logo", cover: "cover", post: "post", event: "event-cover" };

// Compresses, uploads, returns the PATH to save in the DB.
// New file name every time: no stale CDN cache, no overwrite permission needed.
export async function uploadClubImage(clubId: string, kind: ClubImageKind, file: File): Promise<string> {
  const { blob } = await compressImage(file, PRESET[kind]);
  const name = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `${clubId}/${FOLDER[kind]}/${name}.webp`;

  const { error } = await createClient()
    .storage.from(CLUB_MEDIA_BUCKET)
    .upload(path, blob, { contentType: "image/webp", cacheControl: "31536000", upsert: false });

  if (error) throw new Error("Зургийг хадгалж чадсангүй. Эрхээ шалгаад дахин оролдоно уу.");
  return path;
}

// Best effort: a leftover file is harmless, so never throws.
export async function deleteClubImage(path: string): Promise<void> {
  await createClient().storage.from(CLUB_MEDIA_BUCKET).remove([path]);
}
