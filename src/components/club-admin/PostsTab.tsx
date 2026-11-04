"use client";

import { useState } from "react";
import { useClubState } from "@/hooks/use-club";
import { fmtDay, postKindLabel, uid } from "@/lib/club-ops";
import { useClubStore } from "@/stores/club.store";
import type { Post, PostKind } from "@/types/club";
import { ConfirmButton, Empty, Field, ImagePicker, Panel, Switch } from "./ui";

const blank = { kind: "notice" as PostKind, title: "", body: "", image: undefined as string | undefined, pinned: false };

export default function PostsTab({ clubId }: { clubId: string }) {
  const { posts, profile } = useClubState(clubId);
  const update = useClubStore((s) => s.update);
  const [draft, setDraft] = useState(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [filter, setFilter] = useState<PostKind | "all">("all");

  const setPosts = (fn: (p: Post[]) => Post[]) => update(clubId, (s) => ({ ...s, posts: fn(s.posts) }));
  const sorted = [...posts]
    .filter((p) => filter === "all" || p.kind === filter)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt));

  function save() {
    if (editing) setPosts((ps) => ps.map((p) => (p.id === editing ? { ...p, ...draft } : p)));
    else setPosts((ps) => [{ ...draft, id: uid("p"), createdAt: new Date().toISOString() }, ...ps]);
    setDraft(blank);
    setEditing(null);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <Panel
        title={editing ? "Нийтлэл засах" : "Шинэ нийтлэл"}
        desc={`${profile.name}-ийн хуудасны «Мэдээ, мэдэгдэл» хэсэгт нийтлэгдэнэ.`}
        className="h-fit xl:sticky xl:top-6"
      >
        <form onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-4">
          <div className="seg" role="group" aria-label="Төрөл">
            {(Object.keys(postKindLabel) as PostKind[]).map((k) => (
              <button key={k} type="button" aria-pressed={draft.kind === k} onClick={() => setDraft({ ...draft, kind: k })}>{postKindLabel[k]}</button>
            ))}
          </div>
          <Field label="Гарчиг">
            <input required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder={draft.kind === "notice" ? "Жишээ: Энэ долоо хоногийн хурал хойшиллоо" : "Жишээ: Hackathon-ы ялагчид тодорлоо"} className="input" />
          </Field>
          <Field label="Агуулга">
            <textarea required value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} rows={5} className="input resize-y" />
          </Field>
          <div>
            <span className="label">Зураг (заавал биш)</span>
            <ImagePicker value={draft.image} onChange={(image) => setDraft({ ...draft, image })} maxSide={1200} className="h-32" />
          </div>
          <label className="flex items-center gap-3 text-sm">
            <Switch checked={draft.pinned} onChange={(pinned) => setDraft({ ...draft, pinned })} label="Дээр нь бэхлэх" />
            Дээр нь бэхлэх (чухал мэдэгдэл)
          </label>
          <div className="flex gap-2">
            <button className="btn flex-1">{editing ? "Хадгалах" : "Нийтлэх"}</button>
            {editing && <button type="button" onClick={() => { setDraft(blank); setEditing(null); }} className="btn-ghost">Болих</button>}
          </div>
        </form>
      </Panel>

      <div className="space-y-4">
        <div className="seg" role="group" aria-label="Шүүлтүүр">
          {([["all", "Бүгд"], ["notice", "Мэдэгдэл"], ["news", "Мэдээ"]] as [PostKind | "all", string][]).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
              {label} <span className="opacity-60">{id === "all" ? posts.length : posts.filter((p) => p.kind === id).length}</span>
            </button>
          ))}
        </div>
        {sorted.length ? (
          sorted.map((p) => (
            <article key={p.id} className={`surface overflow-hidden ${editing === p.id ? "ring-2 ring-ink" : ""}`}>
              {p.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image} alt="" className="h-40 w-full object-cover" />
              )}
              <div className="p-5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-mute">
                  <span className={`pill ${p.kind === "notice" ? "pill-wait" : "pill-info"}`}>{postKindLabel[p.kind]}</span>
                  {p.pinned && <span className="pill pill-off">Бэхэлсэн</span>}
                  <span className="ml-auto">{fmtDay(p.createdAt)}</span>
                </div>
                <h3 className="mt-3 text-lg font-bold leading-snug">{p.title}</h3>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-mute">{p.body}</p>
                <div className="mt-4 flex gap-4 border-t border-line pt-3">
                  <button type="button" onClick={() => { setEditing(p.id); setDraft({ kind: p.kind, title: p.title, body: p.body, image: p.image, pinned: p.pinned }); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="link-btn">Засах</button>
                  <button type="button" onClick={() => setPosts((ps) => ps.map((x) => (x.id === p.id ? { ...x, pinned: !x.pinned } : x)))} className="link-btn">
                    {p.pinned ? "Бэхэлгээ авах" : "Дээр бэхлэх"}
                  </button>
                  <span className="ml-auto">
                    <ConfirmButton onConfirm={() => { setPosts((ps) => ps.filter((x) => x.id !== p.id)); if (editing === p.id) { setEditing(null); setDraft(blank); } }} />
                  </span>
                </div>
              </div>
            </article>
          ))
        ) : (
          <Empty>Нийтлэл алга. Зүүн талын маягтаар анхны мэдэгдлээ нийтлээрэй.</Empty>
        )}
      </div>
    </div>
  );
}
