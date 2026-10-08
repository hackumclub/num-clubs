"use client";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import Link from "next/link";

export default function EventRegister({ full, title }: { full: boolean; title: string }) {
  const { user } = useAuth();
  const [done, setDone] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  if (done)
    return (
      <div role="status" className="rounded-lg border border-ink-2 bg-wash p-5">
        <p className="font-semibold">Амжилттай бүртгүүллээ.</p>
        <p className="mt-1 text-sm text-mute">«{title}» арга хэмжээний нэвтрэх код таны утсанд илгээгдэнэ.</p>
      </div>
    );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
      className="flex flex-col gap-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <input required value={name || user?.name || ""} onChange={(e) => setName(e.target.value)} placeholder="Нэр" aria-label="Нэр" className="input" />
        <input required inputMode="tel" pattern="[0-9]{8}" title="8 оронтой утасны дугаар" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Утасны дугаар" aria-label="Утас" className="input" />
      </div>
      <button disabled={full} className="btn w-full">{full ? "Суудал дүүрсэн" : "Бүртгүүлэх"}</button>
      {!user && <p className="text-sm text-mute"><Link href="/sign-in" className="underline">Нэвтэрснээр</Link> мэдээлэл автоматаар бөглөгдөнө.</p>}
    </form>
  );
}
