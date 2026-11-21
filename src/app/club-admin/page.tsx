import type { Metadata } from "next";
import Link from "next/link";
import ClubAdmin from "@/components/club-admin/ClubAdmin";
import { clubPermissions, requireAuthContext } from "@/lib/auth/access";
import { getAdminClubState, getClubsByIds, getLookups } from "@/lib/clubs/queries";

export const metadata: Metadata = { title: "Клубын самбар", robots: { index: false } };

// Signed-in only (requireAuthContext redirects to /sign-in). The club comes from the user's
// club_members rows; super admins can open any club with ?club=<slug>.
export default async function ClubAdminPage({ searchParams }: { searchParams: Promise<{ club?: string }> }) {
  const { access } = await requireAuthContext();
  const ids =
    access.systemRole === "super_admin"
      ? "all"
      : access.clubs.filter((c) => c.permissions.includes("club.access")).map((c) => c.clubId);
  const clubs = await getClubsByIds(ids);

  if (!clubs.length)
    return (
      <div className="grid min-h-screen place-items-center px-5 text-center">
        <div>
          <p className="text-xl">Таны удирдах клуб олдсонгүй.</p>
          <p className="mt-2 text-mute">Клубын ерөнхийлөгчийн эрх авахын тулд системийн админтай холбогдоно уу.</p>
          <Link href="/profile" className="btn mt-6">Профайл руу буцах</Link>
        </div>
      </div>
    );

  const { club: wanted } = await searchParams;
  const club = clubs.find((c) => c.slug === wanted) ?? clubs[0];
  const [state, lookups] = await Promise.all([getAdminClubState(club.id), getLookups()]);

  return (
    <ClubAdmin
      key={club.id}
      clubId={club.id}
      slug={club.slug}
      perms={clubPermissions(access, club.id)}
      lookups={lookups}
      initial={state}
      clubs={clubs.map((c) => ({ slug: c.slug, name: c.name }))}
    />
  );
}
