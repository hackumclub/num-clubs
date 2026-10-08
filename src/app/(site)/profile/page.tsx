"use client";
import Link from "next/link";
import { useState } from "react";
import ClubCard from "@/components/ClubCard";
import EventCard from "@/components/EventCard";
import { clubs, events } from "@/lib/data";
import { useAuth } from "@/lib/auth";

export default function Profile() {
  const { user, ready } = useAuth();
  const [mine, setMine] = useState(clubs.slice(0, 3));
  const [regs, setRegs] = useState(events.slice(0, 3));
  if (!ready) return null;
  if (!user)
    return (
      <div className="px-5 py-32 text-center">
        <p className="text-xl">Профайл харахын тулд нэвтэрнэ үү.</p>
        <Link href="/sign-in" className="btn mt-6">Нэвтрэх</Link>
      </div>
    );
  return (
    <>
      <section className="border-b border-line">
        <div className="mx-auto flex max-w-[1440px] items-start gap-8 px-5 py-12 md:px-[100px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/6d27f.png" alt="" className="size-[120px] shrink-0 rounded-full bg-wash object-cover md:size-[168px]" />
          <div className="flex-1">
            <h1 className="text-4xl font-bold tracking-tight">
              <span className="text-mute">{user.name}</span> <span>Оюутан</span>
            </h1>
            <div className="mt-3 flex flex-wrap gap-1">
              <span className="chip">ИТС</span><span className="chip">3-р курс</span><span className="chip">Програм хангамж</span>
              <span className="chip">{user.role === "client" ? "Оюутан" : user.role === "admin" ? "Системийн админ" : "Клубын админ"}</span>
            </div>
            {user.role !== "client" && (
              <Link href={user.role === "admin" ? "/admin" : "/club-admin"} className="btn-ghost mt-5 !py-2">Удирдлагын самбар →</Link>
            )}
          </div>
        </div>
      </section>
      <section className="bg-wash">
        <div className="mx-auto max-w-[1440px] px-5 py-14 md:px-[100px]">
          <h2 className="mb-6 text-2xl font-bold">Миний клубууд</h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {mine.map((c) => <ClubCard key={c.id} club={c} onLeave={() => setMine(mine.filter((x) => x.id !== c.id))} />)}
          </div>
          <h2 className="mb-6 mt-14 text-2xl font-bold">Бүртгүүлсэн арга хэмжээ</h2>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {regs.map((e) => <EventCard key={e.id} event={e} onCancel={() => setRegs(regs.filter((x) => x.id !== e.id))} />)}
          </div>
        </div>
      </section>
    </>
  );
}
