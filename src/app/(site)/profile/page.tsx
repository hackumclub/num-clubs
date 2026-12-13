import type { Metadata } from "next";
import Link from "next/link";
import ProfileHero from "@/components/profile/ProfileHero";
import StudentProfile from "@/components/profile/StudentProfile";
import PresidentProfile from "@/components/profile/PresidentProfile";
import AdminProfile from "@/components/profile/AdminProfile";
import { readAuthState } from "@/lib/auth/access";
import { toProfileUser } from "@/lib/auth/profile-user";
import {
  getAdminClubState,
  getClubsByIds,
  getMyApplications,
  getMyClubs,
  getMyRegistrations,
  listEvents,
} from "@/lib/clubs/queries";
import { getDict } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDict()).meta.profile, robots: { index: false } };
}

export default async function Profile() {
  const [{ user, access }, T] = await Promise.all([readAuthState(), getDict()]);
  const t = T.profile;
  const profile = toProfileUser(user, access);
  if (!user || !access || !profile)
    return (
      <div className="px-5 py-28 text-center">
        <p className="font-display text-2xl font-black">{t.signInPrompt}</p>
        <Link href="/sign-in?next=/profile" className="btn mt-6">{t.signIn}</Link>
      </div>
    );

  const meta = user.user_metadata ?? {};
  const studentCode = typeof meta.student_code === "string" ? meta.student_code : "";

  if (profile.role === "admin") {
    const [clubs, events] = await Promise.all([getClubsByIds("all"), listEvents()]);
    return (
      <>
        <ProfileHero user={profile} subtitle={t.adminSubtitle} chips={[user.email ?? ""]} actions={[{ href: "/admin", label: T.nav.adminDash }, { href: "/clubs", label: T.nav.clubs }]} />
        <AdminProfile clubs={clubs} events={events} />
      </>
    );
  }

  const [applications, myClubs, registrations] = await Promise.all([getMyApplications(), getMyClubs(), getMyRegistrations()]);

  if (profile.role === "club-admin") {
    const ids = access.clubs.filter((c) => c.permissions.includes("club.access")).map((c) => c.clubId);
    const managed = await getClubsByIds(ids);
    const club = managed[0];
    const state = club ? await getAdminClubState(club.id) : null;
    return (
      <>
        <ProfileHero
          user={profile}
          subtitle={club ? t.management(club.name) : t.managementGeneric}
          chips={club ? [club.school, t.membersCount(club.members), T.club.since(club.founded)].filter(Boolean) : []}
          actions={[{ href: "/club-admin", label: T.nav.clubDash }, ...(club ? [{ href: `/clubs/${club.slug}`, label: t.clubPage }] : [])]}
        />
        {club && state && <PresidentProfile club={club} state={state} />}
        <StudentProfile applications={applications} clubs={myClubs} registrations={registrations} compact />
      </>
    );
  }

  return (
    <>
      <ProfileHero
        user={profile}
        subtitle={myClubs.length ? t.memberOf(myClubs.length) : t.notJoined}
        chips={[studentCode, user.email ?? ""].filter(Boolean)}
        actions={[{ href: "/clubs", label: t.findClub }, { href: "/events", label: t.events }]}
      />
      <StudentProfile applications={applications} clubs={myClubs} registrations={registrations} />
    </>
  );
}
