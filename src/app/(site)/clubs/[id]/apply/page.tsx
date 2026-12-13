import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ApplyForm from "@/components/ApplyForm";
import { getSignedInUser } from "@/lib/auth/access";
import { getClubId, getMyApplicationFor, getPublicClub } from "@/lib/clubs/queries";
import { fmtDay, todayLocal } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import type { Answer, MyApplication } from "@/types/club";
import { getDict } from "@/i18n/server";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const club = await getPublicClub((await params).id);
  return club ? { title: (await getDict()).meta.apply(club.profile.name), robots: { index: false } } : {};
}

export default async function ApplyPage({ params }: Params) {
  const { id: slug } = await params;
  // The applicant's status needs only the club id, so it is fetched alongside the club instead of after it.
  const [club, ctx, T, [mine, member]] = await Promise.all([getPublicClub(slug), getSignedInUser(), getDict(), myStatus(slug)]);
  if (!club) notFound();
  const back = `/clubs/${club.slug}`;
  const t = T.apply;

  const header = (
    <div className="text-center">
      <p className="eyebrow">{t.kicker(club.profile.category)}</p>
      <h1 data-in="1" className="mt-2 font-display text-[clamp(36px,6vw,60px)] font-black leading-none">{t.titleA}<mark className="kw">{t.titleB}</mark>.</h1>
      <p className="mt-3 text-lg font-bold text-mute">{club.profile.name}</p>
    </div>
  );

  const message = (title: string, text: string, action: React.ReactNode = <Link href={back} className="btn-ghost mt-6">{t.back}</Link>) => (
    <div className="form-panel w-full p-8 text-center md:p-10">
      <p className="font-display text-2xl font-black">{title}</p>
      <p className="mt-2 text-mute">{text}</p>
      {action}
    </div>
  );

  let body: React.ReactNode;
  const form = club.form;
  const closed = !form.open || club.status !== "active" || (!!form.deadline && form.deadline < todayLocal());

  if (closed) {
    body = message(
      t.closedTitle,
      form.deadline && form.deadline < todayLocal() ? t.deadlinePassed(form.deadline.replaceAll("-", ".")) : t.notRecruiting,
    );
  } else if (!ctx) {
    body = message(
      t.signInTitle,
      t.signInText,
      <div className="mt-6 flex justify-center gap-2">
        <Link href={`/sign-in?next=${encodeURIComponent(`${back}/apply`)}`} className="btn">{T.nav.signIn}</Link>
        <Link href={`/sign-up?next=${encodeURIComponent(`${back}/apply`)}`} className="btn-ghost">{T.nav.signUp}</Link>
      </div>,
    );
  } else {
    if (member) {
      body = message(t.memberTitle, t.memberText);
    } else if (mine && mine.state !== "no") {
      body = message(
        t.sentTitle(T.appState[mine.state]),
        t.sentText(fmtDay(mine.submittedAt)),
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/profile" className="btn">{t.profile}</Link>
          <Link href={back} className="btn-ghost">{t.back}</Link>
        </div>,
      );
    } else {
      // Fill what we already know from the account; the applicant can still change it.
      const meta = ctx.user.user_metadata ?? {};
      const initial: Record<string, Answer> = {};
      for (const q of form.questions) {
        if (q.core === "name" && typeof meta.full_name === "string") initial[q.id] = meta.full_name;
        if (q.core === "studentId" && typeof meta.student_code === "string") initial[q.id] = meta.student_code;
        if (q.core === "email" && ctx.user.email) initial[q.id] = ctx.user.email;
      }
      body = <ApplyForm clubId={club.id} slug={club.slug} form={form} initial={initial} reapply={mine?.state === "no"} />;
    }
  }

  return (
    <div className="form-page">
      <div className="mx-auto flex max-w-[640px] flex-col items-center gap-6">
        {header}
        {body}
      </div>
    </div>
  );
}

/** The visitor's application and membership for this club; only needs the club id. */
async function myStatus(slug: string): Promise<[MyApplication | null, boolean]> {
  const [id, user] = await Promise.all([getClubId(slug), getSignedInUser()]);
  if (!id || !user) return [null, false];
  return Promise.all([getMyApplicationFor(id), isMember(id)]);
}

async function isMember(clubId: string) {
  const supabase = await createClient();
  const { data } = await supabase.rpc("my_club_memberships");
  return ((data ?? []) as { club_id: string; status: string }[]).some((m) => m.club_id === clubId && m.status !== "left");
}
