"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cancelRegistrationAction, registerEventAction } from "@/lib/actions/club-public";

export default function EventRegister({ eventId, title, full, past, signedIn, registered, defaultName }: {
  eventId: string; title: string; full: boolean; past: boolean; signedIn: boolean; registered: boolean; defaultName: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(fn: () => Promise<{ ok: boolean; error?: string }>) {
    setBusy(true);
    setError("");
    try {
      const res = await fn();
      if (!res.ok) setError(res.error ?? "Алдаа гарлаа.");
      else router.refresh();
    } catch {
      setError("Сервертэй холбогдож чадсангүй.");
    } finally {
      setBusy(false);
    }
  }

  if (registered)
    return (
      <div role="status" className="rounded-lg border border-ink-2 bg-wash p-5">
        <p className="font-semibold">Та бүртгүүлсэн байна.</p>
        <p className="mt-1 text-sm text-mute">«{title}» арга хэмжээнд таны бүртгэл клубын ерөнхийлөгчид харагдана.</p>
        {!past && (
          <button type="button" disabled={busy} onClick={() => void run(() => cancelRegistrationAction(eventId))} className="link-btn link-btn-danger mt-3">
            Бүртгэл цуцлах
          </button>
        )}
        {error && <p role="alert" className="mt-2 text-sm text-[#d64545]">{error}</p>}
      </div>
    );

  if (past) return <p className="text-mute">Энэ арга хэмжээ болж өнгөрсөн.</p>;

  if (!signedIn)
    return (
      <div className="flex flex-col gap-3">
        <Link href={`/sign-in?next=${encodeURIComponent(`/events/${eventId}`)}`} className="btn w-full">Нэвтэрч бүртгүүлэх</Link>
        <p className="text-sm text-mute">Бүртгүүлэхийн тулд оюутны бүртгэлээрээ нэвтэрнэ үү.</p>
      </div>
    );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void run(() => registerEventAction(eventId, { name, phone }));
      }}
      className="flex flex-col gap-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} placeholder="Нэр" aria-label="Нэр" className="input" />
        <input required inputMode="tel" pattern="[0-9]{8}" title="8 оронтой утасны дугаар" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Утасны дугаар" aria-label="Утас" className="input" />
      </div>
      {error && <p role="alert" className="text-sm text-[#d64545]">{error}</p>}
      <button disabled={full || busy} className="btn w-full">{full ? "Суудал дүүрсэн" : busy ? "Бүртгэж байна…" : "Бүртгүүлэх"}</button>
    </form>
  );
}
