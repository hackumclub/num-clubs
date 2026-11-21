"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Logo } from "./Header";
import ThemeToggle from "./ThemeToggle";
import { Role, useAuth } from "@/lib/auth";

export function Stat({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <div className="rounded-lg border border-line bg-white p-5">
      <p className="text-sm text-mute">{label}</p>
      <p className="mt-2 text-4xl font-bold tracking-tight">{value}</p>
      {note && <p className="mt-1 text-xs text-mute">{note}</p>}
    </div>
  );
}

export default function DashShell({ role, title, tabs, tab, setTab, children, badges, sidebarNote, headerActions }: {
  /** Who may see this dashboard (UX only: the server checks permissions on every read and write). */
  role: Role | Role[]; title: string; tabs: string[]; tab: string; setTab: (t: string) => void; children: React.ReactNode;
  /** Small count shown next to a tab, e.g. pending requests. */
  badges?: Partial<Record<string, number>>;
  /** Shown under the title in the sidebar, e.g. the club name. */
  sidebarNote?: React.ReactNode;
  /** Shown to the right of the page heading. */
  headerActions?: React.ReactNode;
}) {
  const { user, ready, signOut } = useAuth();
  const router = useRouter();
  const activeTab = useRef<HTMLButtonElement>(null);
  // On phones the tabs are a horizontal strip; keep the open tab in view.
  useEffect(() => {
    activeTab.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [tab]);
  if (!ready) return null;
  const allowed = Array.isArray(role) ? role : [role];
  if (!user || !allowed.includes(user.role))
    return (
      <div className="grid min-h-screen place-items-center px-5 text-center">
        <div>
          <Logo />
          <p className="mb-6 mt-6 text-xl">{title}-д нэвтрэх эрх шаардлагатай.</p>
          <Link href="/sign-in" className="btn">Нэвтрэх</Link>
        </div>
      </div>
    );
  return (
    <div className="min-h-screen bg-wash lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="flex flex-col gap-6 border-b border-line bg-white p-5 lg:min-h-screen lg:border-b-0 lg:border-r">
        <div>
          <div className="flex items-center justify-between gap-2">
            <Logo />
            <ThemeToggle compact />
          </div>
          <p className="mt-2 text-xs uppercase tracking-widest text-mute">{title}</p>
          {sidebarNote}
        </div>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">
          {tabs.map((t) => (
            <button key={t} onClick={() => setTab(t)} aria-current={tab === t} ref={tab === t ? activeTab : undefined}
              className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm transition-colors ${tab === t ? "dash-tab-active bg-ink-2 text-white" : "hover:bg-wash"}`}>
              <span className="flex-1">{t}</span>
              {!!badges?.[t] && (
                <span className="grid min-w-5 place-items-center rounded-full bg-[#d64545] px-1.5 text-[11px] font-bold leading-5 text-white">{badges[t]}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden text-sm lg:block">
          <p className="font-semibold">{user.name}</p>
          <Link href="/" className="block py-1 text-mute hover:text-ink">← Сайт руу буцах</Link>
          <button onClick={async () => { if (await signOut()) router.push("/"); }} className="py-1 text-mute hover:text-ink">Гарах</button>
        </div>
      </aside>
      <main className="min-w-0 p-5 md:p-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold tracking-tight">{tab}</h1>
          {headerActions}
        </div>
        {children}
      </main>
    </div>
  );
}

export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-white">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wider text-mute">
          <tr>{head.map((h) => <th key={h} className="px-5 py-3 font-normal">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line last:border-0 hover:bg-wash/60">
              {r.map((c, j) => <td key={j} className="px-5 py-3.5">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
