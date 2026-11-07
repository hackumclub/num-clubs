"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import DashShell from "@/components/DashShell";
import ClubLogo from "@/components/ClubLogo";
import OverviewTab from "@/components/club-admin/OverviewTab";
import ProfileTab from "@/components/club-admin/ProfileTab";
import PostsTab from "@/components/club-admin/PostsTab";
import EventsTab from "@/components/club-admin/EventsTab";
import FormBuilderTab from "@/components/club-admin/FormBuilderTab";
import ApplicationsTab from "@/components/club-admin/ApplicationsTab";
import MembersTab from "@/components/club-admin/MembersTab";
import AttendanceTab from "@/components/club-admin/AttendanceTab";
import { useClubState, useClubView, useHydrated, useManagedClub } from "@/hooks/use-club";
import { SAVE_FAILED_EVENT } from "@/stores/club.store";

const tabs = [
  { id: "overview", label: "Тойм" },
  { id: "page", label: "Клубын хуудас" },
  { id: "posts", label: "Мэдээ, мэдэгдэл" },
  { id: "events", label: "Арга хэмжээ" },
  { id: "form", label: "Элсэлтийн анкет" },
  { id: "requests", label: "Элсэх хүсэлт" },
  { id: "members", label: "Гишүүд" },
  { id: "attendance", label: "Ирц" },
] as const;
type TabId = (typeof tabs)[number]["id"];

// The open tab lives in the URL hash (#members), so links and the back button work.
const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const readHash = () => window.location.hash.slice(1);

// The club comes from the user's Supabase membership. DashShell shows the sign-in prompt if needed.
export default function ClubAdminPage() {
  const managed = useManagedClub();
  if (managed) return <ClubAdmin clubId={managed.demoId} />;
  return (
    <DashShell role="club-admin" title="Клубын ерөнхийлөгч" tabs={[]} tab="" setTab={() => {}}>
      <p className="text-mute">Таны удирдах клуб олдсонгүй. Админтай холбогдоно уу.</p>
    </DashShell>
  );
}

function ClubAdmin({ clubId }: { clubId: string }) {
  const hash = useSyncExternalStore(subscribe, readHash, () => "");
  const tab = tabs.find((t) => t.id === hash) ?? tabs[0];
  const go = (id: string) => {
    window.location.hash = id;
    window.scrollTo({ top: 0 });
  };

  const hydrated = useHydrated();
  const state = useClubState(clubId);
  const club = useClubView(clubId);
  const pending = state.applications.filter((a) => a.state === "pending").length;

  const [saveFailed, setSaveFailed] = useState(false);
  useEffect(() => {
    const onFail = () => setSaveFailed(true);
    window.addEventListener(SAVE_FAILED_EVENT, onFail);
    return () => window.removeEventListener(SAVE_FAILED_EVENT, onFail);
  }, []);

  const views: Record<TabId, React.ReactNode> = {
    overview: <OverviewTab clubId={clubId} go={go} />,
    page: <ProfileTab clubId={clubId} />,
    posts: <PostsTab clubId={clubId} />,
    events: <EventsTab clubId={clubId} />,
    form: <FormBuilderTab clubId={clubId} />,
    requests: <ApplicationsTab clubId={clubId} go={go} />,
    members: <MembersTab clubId={clubId} />,
    attendance: <AttendanceTab clubId={clubId} />,
  };

  return (
    <DashShell
      role="club-admin"
      title="Клубын ерөнхийлөгч"
      tabs={tabs.map((t) => t.label)}
      tab={tab.label}
      setTab={(label) => go(tabs.find((t) => t.label === label)?.id ?? "overview")}
      badges={{ "Элсэх хүсэлт": pending }}
      sidebarNote={
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-wash p-2">
          <ClubLogo club={club} size={32} />
          <p className="min-w-0 truncate text-sm font-semibold">{club.name}</p>
        </div>
      }
      headerActions={
        <Link href={`/clubs/${clubId}`} target="_blank" className="btn-ghost !py-2 !text-sm">
          Нийтийн хуудас харах ↗
        </Link>
      }
    >
      {saveFailed && (
        <div role="alert" className="notice-error mb-6 flex items-center justify-between gap-3 rounded-2xl p-4 text-sm">
          <p>Сүүлийн өөрчлөлтийг хадгалж чадсангүй — хөтчийн санах ой дүүрсэн байж магадгүй. Том зургуудаас хасаад дахин оролдоно уу.</p>
          <button type="button" onClick={() => setSaveFailed(false)} aria-label="Хаах">✕</button>
        </div>
      )}
      {hydrated ? views[tab.id] : <p className="text-mute">Ачаалж байна…</p>}
    </DashShell>
  );
}
