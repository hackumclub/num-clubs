"use client";

import { useCanUpdateClub, useClubState } from "@/hooks/use-club";
import { categories, schools, type Category, type School } from "@/lib/data";
import { heroBackground, themes } from "@/lib/club-ops";
import { useClubStore } from "@/stores/club.store";
import { useClubRecord } from "@/providers/club-records-provider";
import LogoUploader from "./LogoUploader";
import type { ClubProfile, CoverTheme, Socials } from "@/types/club";
import { ConfirmButton, Field, ImagePicker, LinesEditor, Panel, SavedNote, TagInput } from "./ui";

const socialFields: { key: keyof Socials; label: string; placeholder: string }[] = [
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/…" },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/…" },
  { key: "website", label: "Вэбсайт", placeholder: "https://…" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@…" },
];

export default function ProfileTab({ clubId }: { clubId: string }) {
  const { profile: p } = useClubState(clubId);
  const record = useClubRecord(clubId); // set when this club exists in Supabase
  const logo = record?.logoUrl ?? p.logo;
  const canEditLogo = useCanUpdateClub(record?.uuid);
  const update = useClubStore((s) => s.update);
  const reset = useClubStore((s) => s.reset);
  const set = (patch: Partial<ClubProfile>) => update(clubId, (s) => ({ ...s, profile: { ...s.profile, ...patch } }));

  return (
    <div className="space-y-6">
      <Panel
        title="Нүүр зураг"
        desc="Клубын хуудасны дээд хэсэгт харагдана. Зураг оруулаагүй үед доорх өнгөний загвар ашиглагдана."
        actions={<SavedNote />}
      >
        {/* Live preview of the hero */}
        <div className="relative overflow-hidden rounded-2xl px-6 py-8 text-white" style={heroBackground(p.cover, p.theme)}>
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-white/95 p-1">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt="" className="size-10 rounded-lg object-cover" />
              ) : (
                <span className="grid size-10 place-items-center rounded-lg bg-[#2c2c2c] font-semibold">{p.name[0]}</span>
              )}
            </span>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-white/70">{p.category} · {p.school}</span>
          </div>
          <p className="mt-4 max-w-[18ch] text-3xl font-black leading-none tracking-[-0.05em] md:text-4xl">{p.name || "Клубын нэр"}</p>
          <p className="mt-3 line-clamp-2 max-w-[52ch] text-sm text-white/80">{p.desc}</p>
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-[1fr_200px]">
          <div>
            <p className="label">Зураг</p>
            <ImagePicker value={p.cover} onChange={(cover) => set({ cover })} label="Нүүр зураг оруулах" className="h-36" />
            <p className="label mt-5">Өнгөний загвар</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(themes) as CoverTheme[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => set({ theme: t })}
                  aria-pressed={p.theme === t}
                  className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-sm transition-colors ${p.theme === t ? "border-ink" : "border-line hover:border-mute"}`}
                >
                  <span className="size-6 rounded-full" style={{ background: themes[t].css }} />
                  {themes[t].label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="label">Лого</p>
            {record ? (
              <LogoUploader clubUuid={record.uuid} url={record.logoUrl} canEdit={canEditLogo} />
            ) : (
              <ImagePicker value={p.logo} onChange={(logo) => set({ logo })} kind="logo" maxSide={256} label="Лого" className="aspect-square" />
            )}
          </div>
        </div>
      </Panel>

      <Panel title="Үндсэн мэдээлэл">
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Клубын нэр" className="md:col-span-3">
            <input value={p.name} onChange={(e) => set({ name: e.target.value })} className="input" />
          </Field>
          <Field label="Ангилал">
            <select value={p.category} onChange={(e) => set({ category: e.target.value as Category })} className="input">
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Сургууль">
            <select value={p.school} onChange={(e) => set({ school: e.target.value as School })} className="input">
              {schools.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Байгуулагдсан он">
            <input type="number" min={1950} max={2100} value={p.founded} onChange={(e) => set({ founded: Number(e.target.value) || p.founded })} className="input" />
          </Field>
          <Field label="Зорилго (товч танилцуулга)" hint="Клубын карт болон хуудасны дээд хэсэгт харагдана" className="md:col-span-3">
            <textarea value={p.desc} onChange={(e) => set({ desc: e.target.value })} rows={3} className="input resize-y" />
          </Field>
          <Field label="Алсын хараа" className="md:col-span-3">
            <textarea value={p.vision} onChange={(e) => set({ vision: e.target.value })} rows={3} className="input resize-y" />
          </Field>
          <div className="md:col-span-3">
            <span className="label">Таг</span>
            <TagInput value={p.tags} onChange={(tags) => set({ tags })} />
          </div>
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Элсэх шаардлага" desc="Клубын хуудасны «Гишүүнээр элсэх» хэсэгт жагсаалтаар харагдана.">
          <LinesEditor value={p.requirements} onChange={(requirements) => set({ requirements })} placeholder="Жишээ: Долоо хоногт 3+ цаг гаргах" addLabel="＋ Шаардлага нэмэх" />
        </Panel>

        <Panel title="Сошиал холбоосууд" desc="Хоосон үлдээсэн холбоос хуудсанд харагдахгүй.">
          <div className="space-y-3">
            {socialFields.map((f) => (
              <Field key={f.key} label={f.label}>
                <input type="url" value={p.socials[f.key]} onChange={(e) => set({ socials: { ...p.socials, [f.key]: e.target.value } })} placeholder={f.placeholder} className="input input-sm" />
              </Field>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title="Үйл ажиллагаа" desc="«Бид юу хийдэг вэ» хэсэг. Клубынхаа тогтмол үйл ажиллагааг бичнэ үү.">
        <ol className="grid gap-3 md:grid-cols-2">
          {p.activities.map((a, i) => (
            <li key={i} className="rounded-xl border border-line p-3">
              <div className="flex items-center gap-2">
                <span className="num-badge !size-7 !text-xs">{String(i + 1).padStart(2, "0")}</span>
                <input
                  value={a.title}
                  onChange={(e) => set({ activities: p.activities.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })}
                  placeholder="Гарчиг"
                  aria-label={`${i + 1}-р үйл ажиллагааны гарчиг`}
                  className="min-w-0 flex-1 bg-transparent font-semibold outline-none"
                />
                <button type="button" onClick={() => set({ activities: p.activities.filter((_, j) => j !== i) })} aria-label="Хасах" className="link-btn link-btn-danger px-1">✕</button>
              </div>
              <textarea
                value={a.body}
                onChange={(e) => set({ activities: p.activities.map((x, j) => (j === i ? { ...x, body: e.target.value } : x)) })}
                rows={2}
                placeholder="Товч тайлбар"
                aria-label={`${i + 1}-р үйл ажиллагааны тайлбар`}
                className="mt-2 w-full resize-none bg-transparent text-sm text-mute outline-none"
              />
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => set({ activities: [...p.activities, { title: "", body: "" }] })} className="link-btn mt-3 font-semibold">
          ＋ Үйл ажиллагаа нэмэх
        </button>
      </Panel>

      <div className="flex justify-end">
        <ConfirmButton onConfirm={() => reset(clubId, "profile")} confirmLabel="Хуудасны бүх өөрчлөлт устна. Дахин дарна уу">
          Клубын хуудсыг анхны байдалд нь оруулах
        </ConfirmButton>
      </div>
    </div>
  );
}
