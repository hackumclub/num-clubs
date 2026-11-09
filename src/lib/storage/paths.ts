// Pure path/URL helpers for the `club-media` bucket. Safe on server and client.
// Layout: {club_id}/logo/{file}.webp -> clubs.profile_picture
//         {club_id}/events/{file}.webp -> events.image_path

export const CLUB_MEDIA_BUCKET = "club-media";

export type ClubImageKind = "logo" | "event";

export const FOLDER: Record<ClubImageKind, string> = { logo: "logo", event: "events" };

// DB stores the path, never the URL.
export function clubImageUrl(path: string | null | undefined): string | undefined {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!path || !base) return undefined;
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${base}/storage/v1/object/public/${CLUB_MEDIA_BUCKET}/${encoded}`;
}

// True only for a real logo path of this club. Rejects "", "test" and other clubs' files.
export function isClubLogoPath(clubId: string, path: string | null | undefined): path is string {
  return !!path && new RegExp(`^${clubId}/logo/[\\w-]+\\.webp$`).test(path);
}
