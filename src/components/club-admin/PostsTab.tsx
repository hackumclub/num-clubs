"use client";

import { useState } from "react";
import { deletePostAction, savePostAction } from "@/lib/actions/club-admin";
import { newId, postKindLabel } from "@/lib/club-ops";
import { fmtDay } from "@/lib/dates";
import { deleteClubImage } from "@/lib/storage/club-media";
import { clubImageUrl } from "@/lib/storage/paths";
import type { Post, PostKind } from "@/types/club";
import { useClub } from "./store";
import { ConfirmButton, Empty, Field, ImagePicker, NoAccess, Panel, Switch } from "./ui";

const blank = { kind: "notice" as PostKind, title: "", body: "", image: undefined as string | undefined, pinned: false };

export default function PostsTab() {
  const { s, clubId, can, mutate } = useClub();
  const { posts, profile } = s;
  const [draft, setDraft] = useState(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [filter, setFilter] = useState<PostKind | "all">("all");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const setPosts = (fn: (p: Post[]) => Post[]) => (st: typeof s) => ({ ...st, posts: fn(st.posts) });
  const sorted = [...posts]
    .filter((p) => filter === "all" || p.kind === filter)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt));

  if (!can("content.publish")) return <NoAccess what="Мэдээ, мэдэгдэл" />;
  const canDelete = can("content.delete");

  // An image uploaded for a draft that is then abandoned would be left behind in storage.
  function discard() {
    const saved = editing ? posts.find((p) => p.id === editing)?.image : undefined;
    if (draft.image && draft.image !== saved) void deleteClubImage(draft.image);
    setDraft(blank);
    setEditing(null);
    setError("");
  }

  async function save() {
    setBusy(true);
    setError("");
    const id = editing ?? newId();
    const existing = posts.find((p) => p.id === id);
    const post: Post = { ...draft, id, createdAt: existing?.createdAt ?? new Date().toISOString() };
    const res = await mutate(
      setPosts((ps) => (editing ? ps.map((p) => (p.id === id ? post : p)) : [post, ...ps])),
      () => savePostAction(clubId, post, !editing),
    );
    setBusy(false);
    if (!res.ok) return setError(res.error);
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
        <form onSubmit={(e) => { e.preventDefault(); void save(); }} className="space-y-4">
          <div className="seg" role="group" aria-label="Төрөл">
            {(Object.keys(postKindLabel) as PostKind[]).map((k) => (
              <button key={k} type="button" aria-pressed={draft.kind === k} onClick={() => setDraft({ ...draft, kind: k })}>{postKindLabel[k]}</button>
            ))}
          </div>
          <Field label="Гарчиг">
            <input required maxLength={200} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder={draft.kind === "notice" ? "Жишээ: Энэ долоо хоногийн хурал хойшиллоо" : "Жишээ: Hackathon-ы ялагчид тодорлоо"} className="input" />
          </Field>
          <Field label="Агуулга">
            <textarea required maxLength={10000} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} rows={5} className="input resize-y" />
          </Field>
          <div>
            <span className="label">Зураг (заавал биш)</span>
            <ImagePicker clubId={clubId} kind="post" value={draft.image} onChange={(image) => setDraft({ ...draft, image })} className="h-32" />
          </div>
          <label className="flex items-center gap-3 text-sm">
            <Switch checked={draft.pinned} onChange={(pinned) => setDraft({ ...draft, pinned })} label="Дээр нь бэхлэх" />
            Дээр нь бэхлэх (чухал мэдэгдэл)
          </label>
          {error && <p role="alert" className="text-sm text-[#d64545]">{error}</p>}
          <div className="flex gap-2">
            <button disabled={busy} className="btn flex-1">{busy ? "Хадгалж байна…" : editing ? "Хадгалах" : "Нийтлэх"}</button>
            {(editing || draft.image) && <button type="button" onClick={discard} className="btn-ghost">Болих</button>}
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
                <img src={clubImageUrl(p.image)} alt="" className="h-40 w-full object-cover" />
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
                  <button type="button" onClick={() => { setError(""); setEditing(p.id); setDraft({ kind: p.kind, title: p.title, body: p.body, image: p.image, pinned: p.pinned }); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="link-btn">Засах</button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...p, pinned: !p.pinned };
                      void mutate(setPosts((ps) => ps.map((x) => (x.id === p.id ? next : x))), () => savePostAction(clubId, next));
                    }}
                    className="link-btn"
                  >
                    {p.pinned ? "Бэхэлгээ авах" : "Дээр бэхлэх"}
                  </button>
                  {canDelete && (
                    <span className="ml-auto">
                      <ConfirmButton
                        onConfirm={() => {
                          void mutate(setPosts((ps) => ps.filter((x) => x.id !== p.id)), () => deletePostAction(clubId, p.id));
                          if (editing === p.id) { setEditing(null); setDraft(blank); }
                        }}
                      />
                    </span>
                  )}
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
