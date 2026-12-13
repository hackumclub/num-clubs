"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cancelRegistrationAction, registerEventAction } from "@/lib/actions/club-public";
import { useT } from "@/i18n/client";

export default function EventRegister({ eventId, title, full, past, signedIn, registered, defaultName }: {
  eventId: string; title: string; full: boolean; past: boolean; signedIn: boolean; registered: boolean; defaultName: string;
}) {
  const router = useRouter();
  const t = useT().register;
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(fn: () => Promise<{ ok: boolean; error?: string }>) {
    setBusy(true);
    setError("");
    try {
      const res = await fn();
      if (!res.ok) setError(res.error ?? t.error);
      else router.refresh();
    } catch {
      setError(t.network);
    } finally {
      setBusy(false);
    }
  }

  if (registered)
    return (
      <div role="status" className="rounded-2xl border border-line bg-wash p-5">
        <p className="font-display font-black">✓ {t.done}</p>
        <p className="mt-1 text-sm text-mute">{t.doneNote(title)}</p>
        {!past && (
          <button type="button" disabled={busy} onClick={() => void run(() => cancelRegistrationAction(eventId))} className="link-btn link-btn-danger mt-3">
            {t.cancel}
          </button>
        )}
        {error && <p role="alert" className="mt-2 text-sm text-[#d64545]">{error}</p>}
      </div>
    );

  if (past) return <p className="text-mute">{t.pastNote}</p>;

  if (!signedIn)
    return (
      <div className="flex flex-col gap-3">
        <Link href={`/sign-in?next=${encodeURIComponent(`/events/${eventId}`)}`} className="btn w-full">{t.signIn}</Link>
        <p className="text-sm text-mute">{t.signInHint}</p>
      </div>
    );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void run(() => registerEventAction(eventId, { name, phone }));
      }}
      className="flex flex-col gap-3"
    >
      <div className="grid gap-3">
        <input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} placeholder={t.name} aria-label={t.name} className="input" />
        <input required inputMode="tel" pattern="[0-9]{8}" title={t.phoneTitle} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t.phone} aria-label={t.phone} className="input" />
      </div>
      {error && <p role="alert" className="text-sm text-[#d64545]">{error}</p>}
      <button disabled={full || busy} className="btn w-full">{full ? t.seatsFull : busy ? t.registering : t.submit}</button>
    </form>
  );
}
