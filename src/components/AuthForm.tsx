"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { homeFor, Role, useAuth } from "@/lib/auth";

const roles: { id: Role; label: string }[] = [
  { id: "client", label: "Оюутан" },
  { id: "club-admin", label: "Клубын ерөнхийлөгч" },
  { id: "admin", label: "Админ" },
];

export default function AuthForm({ mode }: { mode: "in" | "up" }) {
  const { signIn } = useAuth();
  const router = useRouter();
  const [show, setShow] = useState(false);
  const [role, setRole] = useState<Role>("client");
  const up = mode === "up";
  return (
    <div className="bg-wash px-5 py-16">
      <h1 className="text-center text-5xl font-bold tracking-[-0.96px]">{up ? "Бүртгүүлэх" : "Нэвтрэх"}</h1>
      <form
        className="mx-auto mt-8 flex w-full max-w-[480px] flex-col gap-6 rounded-lg bg-white p-6"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const name = String(f.get("name") || f.get("email")).split("@")[0];
          const user = { name: name.charAt(0).toUpperCase() + name.slice(1), role };
          signIn(user);
          router.push(homeFor(role));
        }}
      >
        <fieldset>
          <legend className="mb-2 text-sm text-mute">Эрх (демо)</legend>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-wash p-1">
            {roles.map((r) => (
              <button key={r.id} type="button" aria-pressed={role === r.id} onClick={() => setRole(r.id)} className={`rounded-md px-2 py-2 text-sm transition-colors ${role === r.id ? "bg-ink-2 text-white" : "hover:bg-line"}`}>
                {r.label}
              </button>
            ))}
          </div>
        </fieldset>
        {up && <input name="name" required placeholder="Нэр" aria-label="Нэр" className="input" />}
        <input name="email" type="email" required placeholder="И-мэйл" aria-label="И-мэйл" className="input" />
        {up && <input name="code" required placeholder="Оюутны код" aria-label="Оюутны код" className="input" />}
        <input type={show ? "text" : "password"} required minLength={6} placeholder="Нууц үг" aria-label="Нууц үг" className="input" />
        {up && <input type={show ? "text" : "password"} required minLength={6} placeholder="Нууц үг давтах" aria-label="Нууц үг давтах" className="input" />}
        <div className="flex items-center justify-between text-base">
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" checked={show} onChange={() => setShow(!show)} className="size-4 appearance-none rounded bg-white ring-1 ring-line checked:bg-ink-2 checked:ring-ink-2" />
            Нууц үг харах
          </label>
          {!up && <button type="button" className="text-mute hover:text-ink">Нууц үг сэргээх</button>}
        </div>
        <button className="btn w-full">{up ? "Бүртгүүлэх" : "Нэвтрэх"}</button>
        <p className="text-center text-sm text-mute">
          {up ? "Бүртгэлтэй юу? " : "Бүртгэлгүй юу? "}
          <Link href={up ? "/sign-in" : "/sign-up"} className="text-ink underline">{up ? "Нэвтрэх" : "Бүртгүүлэх"}</Link>
        </p>
      </form>
    </div>
  );
}
