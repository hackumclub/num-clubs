// Pure path/URL helpers for the `club-media` bucket. Safe on server and client.
// Layout: {club_id}/logo/{file}.webp   -> clubs.profile_picture
//         {club_id}/cover/{file}.webp  -> clubs.cover_path
//         {club_id}/posts/{file}.webp  -> club_posts.image_path
//         {club_id}/events/{file}.webp -> events.image_path

export const CLUB_MEDIA_BUCKET = "club-media";

export type ClubImageKind = "logo" | "cover" | "post" | "event";

export const FOLDER: Record<ClubImageKind, string> = { logo: "logo", cover: "cover", post: "posts", event: "events" };

// DB stores the path, never the URL.
export function clubImageUrl(path: string | null | undefined): string | undefined {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!path || !base) return undefined;
  // Static files shipped with the site (e.g. /assets/...) are already URLs.
  if (path.startsWith("/")) return path;
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${base}/storage/v1/object/public/${CLUB_MEDIA_BUCKET}/${encoded}`;
}

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

// True only for a real image path of this club and kind. Rejects "", "test" and other clubs' files.
export function isClubImagePath(clubId: string, kind: ClubImageKind, path: string | null | undefined): path is string {
  if (!path || !new RegExp(`^${UUID}$`, "i").test(clubId)) return false;
  return new RegExp(`^${clubId}/${FOLDER[kind]}/[\\w-]+\\.webp$`, "i").test(path);
}

export const isClubLogoPath = (clubId: string, path: string | null | undefined): path is string =>
  isClubImagePath(clubId, "logo", path);
