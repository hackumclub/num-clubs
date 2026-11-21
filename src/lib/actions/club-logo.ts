"use server";

import { checkClubPermission } from "@/lib/auth/access";
import { CLUB_MEDIA_BUCKET, isClubLogoPath } from "@/lib/storage/paths";

type Result = { ok: true } | { ok: false; error: string };

// path = new logo path, or "" to remove the logo ("" because profile_picture may be NOT NULL).
export async function setClubLogoAction(clubId: string, path: string): Promise<Result> {
  // never trust the client: re-check permission on the server
  const ctx = await checkClubPermission(clubId, "club.update");
  if (!ctx) return { ok: false, error: "Логог зөвхөн клубын админ өөрчилнө." };
  const { supabase } = ctx;

  // only this club's own logo files are accepted
  if (path !== "" && !isClubLogoPath(clubId, path)) {
    return { ok: false, error: "Зургийн зам буруу байна." };
  }

  const { data: before } = await supabase.from("clubs").select("profile_picture").eq("id", clubId).maybeSingle();

  // select() so a row blocked by RLS shows up as 0 rows instead of a silent no-op
  const { data, error } = await supabase.from("clubs").update({ profile_picture: path }).eq("id", clubId).select("id");
  if (error || !data?.length) return { ok: false, error: "Логог хадгалж чадсангүй. Эрхээ шалгана уу." };

  // drop the replaced file; best effort
  const old = before?.profile_picture;
  if (isClubLogoPath(clubId, old) && old !== path) {
    await supabase.storage.from(CLUB_MEDIA_BUCKET).remove([old]);
  }

  return { ok: true };
}
