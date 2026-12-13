"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Logo } from "./Header";
import ThemeToggle from "./ThemeToggle";
import { Role, useAuth } from "@/lib/auth";

export function Stat({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <div className="surface p-5">
      <p className="text-sm font-bold text-mute">{label}</p>
      <p className="mt-2 font-display text-4xl font-black tracking-tight">{value}</p>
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
          <div className="flex justify-center"><Logo /></div>
          <p className="mb-6 mt-6 font-display text-xl font-black">{title}-д нэвтрэх эрх шаардлагатай.</p>
          <Link href="/sign-in" className="btn">Нэвтрэх</Link>
        </div>
      </div>
    );
  return (
    <div className="min-h-screen bg-[radial-gradient(60%_45%_at_100%_0%,rgb(0_0_0/0.04),transparent_70%),radial-gradient(45%_40%_at_0%_100%,rgb(0_171_132/0.06),transparent_70%)] lg:grid lg:grid-cols-[256px_1fr]">
      <aside className="dash-chrome flex flex-col gap-6 p-5 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div>
          <div className="flex items-center justify-between gap-2">
            <Logo light />
            <ThemeToggle compact />
          </div>
          <p className="mt-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white/90 ring-1 ring-white/20">{title}</p>
          {sidebarNote}
        </div>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col">
          {tabs.map((t) => (
            <button key={t} onClick={() => setTab(t)} aria-current={tab === t} ref={tab === t ? activeTab : undefined}
              className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-left text-sm font-bold transition-colors ${tab === t ? "bg-white text-brand-deep shadow-[0_6px_16px_-8px_rgb(0_0_0/0.6)]" : "text-white/80 hover:bg-white/12 hover:text-white"}`}>
              <span className="flex-1">{t}</span>
              {!!badges?.[t] && (
                <span className="grid min-w-5 place-items-center rounded-full bg-[#e5bf03] px-1.5 text-[11px] font-black leading-5 text-[#0a0a0a]">{badges[t]}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="mt-auto hidden rounded-[20px] bg-white/10 p-4 text-sm ring-1 ring-white/15 lg:block">
          <p className="font-bold text-white">{user.name}</p>
          <Link href="/" className="block py-1 text-white/75 hover:text-white">← Сайт руу буцах</Link>
          <button onClick={async () => { if (await signOut()) router.push("/"); }} className="py-1 text-white/75 hover:text-white">Гарах</button>
        </div>
      </aside>
      <main className="min-w-0 p-5 md:p-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-3xl font-black tracking-tight md:text-4xl">{tab}</h1>
          {headerActions}
        </div>
        {children}
      </main>
    </div>
  );
}

export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="surface overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="border-b border-line text-xs font-bold text-faint">
          <tr>{head.map((h) => <th key={h} className="px-5 py-3 font-bold">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-line last:border-0 hover:bg-brand-tint/50">
              {r.map((c, j) => <td key={j} className="px-5 py-3.5">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
