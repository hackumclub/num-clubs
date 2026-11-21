"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import DashShell from "@/components/DashShell";
import ClubLogo from "@/components/ClubLogo";
import OverviewTab from "./OverviewTab";
import ProfileTab from "./ProfileTab";
import PostsTab from "./PostsTab";
import EventsTab from "./EventsTab";
import FormBuilderTab from "./FormBuilderTab";
import ApplicationsTab from "./ApplicationsTab";
import MembersTab from "./MembersTab";
import AttendanceTab from "./AttendanceTab";
import { ClubAdminProvider, useAdmin, useAdminApi, useClub } from "./store";
import type { ClubState, Lookups } from "@/types/club";

const tabs = [
  { id: "overview", label: "Тойм", perm: "club.access" },
  { id: "page", label: "Клубын хуудас", perm: "club.update" },
  { id: "posts", label: "Мэдээ, мэдэгдэл", perm: "content.publish" },
  { id: "events", label: "Арга хэмжээ", perm: "content.publish" },
  { id: "form", label: "Элсэлтийн анкет", perm: "forms.manage" },
  { id: "requests", label: "Элсэх хүсэлт", perm: "responses.read" },
  { id: "members", label: "Гишүүд", perm: "members.manage" },
  { id: "attendance", label: "Ирц", perm: "members.manage" },
] as const;
type TabId = (typeof tabs)[number]["id"];

// The open tab lives in the URL hash (#members), so links and the back button work.
const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const readHash = () => window.location.hash.slice(1);

type Props = {
  clubId: string;
  slug: string;
  perms: string[];
  lookups: Lookups;
  initial: ClubState;
  /** Clubs this person can manage, for the switcher. */
  clubs: { slug: string; name: string }[];
};

export default function ClubAdmin({ clubId, slug, perms, lookups, initial, clubs }: Props) {
  return (
    <ClubAdminProvider clubId={clubId} slug={slug} perms={perms} lookups={lookups} initial={initial}>
      <Dashboard clubs={clubs} />
    </ClubAdminProvider>
  );
}

function Dashboard({ clubs }: { clubs: Props["clubs"] }) {
  const router = useRouter();
  const { s, clubId, slug, can } = useClub();
  const visible = tabs.filter((t) => can(t.perm) || t.id === "overview");
  const hash = useSyncExternalStore(subscribe, readHash, () => "");
  const tab = visible.find((t) => t.id === hash) ?? visible[0];
  const go = (id: string) => {
    window.location.hash = id;
    window.scrollTo({ top: 0 });
  };
  const pending = s.applications.filter((a) => a.state === "pending").length;
  const club = { id: clubId, slug, name: s.profile.name, logo: s.profile.logo };

  const views: Record<TabId, React.ReactNode> = {
    overview: <OverviewTab go={go} />,
    page: <ProfileTab />,
    posts: <PostsTab />,
    events: <EventsTab />,
    form: <FormBuilderTab />,
    requests: <ApplicationsTab go={go} />,
    members: <MembersTab />,
    attendance: <AttendanceTab />,
  };

  return (
    <DashShell
      role={["club-admin", "admin"]}
      title="Клубын самбар"
      tabs={visible.map((t) => t.label)}
      tab={tab.label}
      setTab={(label) => go(visible.find((t) => t.label === label)?.id ?? "overview")}
      badges={{ "Элсэх хүсэлт": pending }}
      sidebarNote={
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-2 rounded-xl bg-wash p-2">
            <ClubLogo club={club} size={32} />
            <p className="min-w-0 truncate text-sm font-semibold">{club.name}</p>
          </div>
          {clubs.length > 1 && (
            <select
              value={slug}
              onChange={(e) => router.push(`/club-admin?club=${encodeURIComponent(e.target.value)}`)}
              aria-label="Клуб солих"
              className="input input-sm"
            >
              {clubs.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          )}
        </div>
      }
      headerActions={
        <Link href={`/clubs/${slug}`} target="_blank" className="btn-ghost !py-2 !text-sm">
          Нийтийн хуудас харах ↗
        </Link>
      }
    >
      <SaveError />
      {views[tab.id]}
    </DashShell>
  );
}

function SaveError() {
  const error = useAdmin((s) => s.error);
  const api = useAdminApi();
  if (!error) return null;
  return (
    <div role="alert" className="notice-error mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 text-sm">
      <p className="min-w-0 flex-1">{error}</p>
      <button type="button" onClick={api.retry} className="font-semibold underline underline-offset-4">Дахин хадгалах</button>
      <button type="button" onClick={api.clearError} aria-label="Хаах">✕</button>
    </div>
  );
}
