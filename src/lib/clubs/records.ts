import "server-only";

import { clubs } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { clubImageUrl, isClubLogoPath } from "@/lib/storage/paths";
import type { ClubRecord } from "@/types/club";

// Supabase clubs matched to demo clubs by slug. Clubs without a demo match are skipped.
export async function getClubRecords(): Promise<ClubRecord[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("clubs").select("id, slug, profile_picture");
  if (error || !data) return [];

  return data.flatMap((row) => {
    const demo = clubs.find((c) => c.slug && c.slug === row.slug);
    if (!demo) return [];
    const logoUrl = isClubLogoPath(row.id, row.profile_picture) ? clubImageUrl(row.profile_picture) : undefined;
    return [{ demoId: demo.id, uuid: row.id, logoUrl }];
  });
}
