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

export const metadata: Metadata = { title: "Профайл", robots: { index: false } };

export default async function Profile() {
  const { user, access } = await readAuthState();
  const profile = toProfileUser(user, access);
  if (!user || !access || !profile)
    return (
      <div className="px-5 py-32 text-center">
        <p className="text-xl">Профайл харахын тулд нэвтэрнэ үү.</p>
        <Link href="/sign-in?next=/profile" className="btn mt-6">Нэвтрэх</Link>
      </div>
    );

  const meta = user.user_metadata ?? {};
  const studentCode = typeof meta.student_code === "string" ? meta.student_code : "";

  if (profile.role === "admin") {
    const [clubs, events] = await Promise.all([getClubsByIds("all"), listEvents()]);
    return (
      <>
        <ProfileHero user={profile} subtitle="Системийн админ · бүх клубыг удирдана" chips={[user.email ?? ""]} actions={[{ href: "/admin", label: "Админ самбар" }, { href: "/clubs", label: "Клубүүд" }]} />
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
          subtitle={club ? `${club.name}-ийн удирдлага` : "Клубын удирдлага"}
          chips={club ? [club.school, `${club.members} гишүүн`, `${club.founded} оноос`].filter(Boolean) : []}
          actions={[{ href: "/club-admin", label: "Клубын самбар" }, ...(club ? [{ href: `/clubs/${club.slug}`, label: "Клубын хуудас" }] : [])]}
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
        subtitle={myClubs.length ? `${myClubs.length} клубын гишүүн` : "Клубт нэгдээгүй байна"}
        chips={[studentCode, user.email ?? ""].filter(Boolean)}
        actions={[{ href: "/clubs", label: "Клуб хайх" }, { href: "/events", label: "Эвентүүд" }]}
      />
      <StudentProfile applications={applications} clubs={myClubs} registrations={registrations} />
    </>
  );
}
