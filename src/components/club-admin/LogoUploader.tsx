"use client";

import { useRef, useState } from "react";
import { setClubLogoAction } from "@/lib/actions/club-logo";
import { deleteClubImage, uploadClubImage } from "@/lib/storage/club-media";

// Logo upload for a club that exists in Supabase: compress -> upload -> save path (server action).
export default function LogoUploader({ clubUuid, url, canEdit, onChange }: {
  clubUuid: string; url?: string; canEdit: boolean; onChange?: (path: string | undefined) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(file: File | undefined) {
    if (!file) return;
    setError("");
    setBusy(true);
    let path: string | undefined;
    try {
      path = await uploadClubImage(clubUuid, "logo", file);
      const res = await setClubLogoAction(clubUuid, path);
      if (!res.ok) throw new Error(res.error);
      onChange?.(path);
    } catch (e) {
      // save refused: don't leave an orphan file behind
      if (path) void deleteClubImage(path);
      setError(e instanceof Error ? e.message : "Алдаа гарлаа.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  async function remove() {
    setError("");
    setBusy(true);
    const res = await setClubLogoAction(clubUuid, "");
    if (!res.ok) setError(res.error);
    else onChange?.(undefined);
    setBusy(false);
  }

  // editors can see the logo but only club admins (club.update) can change it
  if (!canEdit) {
    return (
      <div>
        <div className="drop-zone relative aspect-square w-full overflow-hidden">
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className="absolute inset-0 size-full object-contain p-2" />
          ) : (
            <span className="px-4 text-center text-sm text-mute">Лого байхгүй</span>
          )}
        </div>
        <p className="mt-2 text-xs text-[#d64545]">Логог зөвхөн клубын админ өөрчилнө.</p>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        aria-label="Лого солих"
        disabled={busy}
        onClick={() => input.current?.click()}
        className="drop-zone relative aspect-square w-full overflow-hidden"
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="absolute inset-0 size-full object-contain p-2" />
        ) : (
          <span className="px-4 text-center text-sm">{busy ? "Хадгалж байна…" : "＋ Лого"}</span>
        )}
      </button>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => void pick(e.target.files?.[0])} />
      <div className="mt-2 flex gap-4">
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className="link-btn">{url ? "Солих" : "Сонгох"}</button>
        {url && <button type="button" disabled={busy} onClick={() => void remove()} className="link-btn link-btn-danger">Хасах</button>}
      </div>
      {busy && url && <p className="mt-1 text-xs text-mute">Хадгалж байна…</p>}
      {error && <p role="alert" className="mt-1 text-xs text-[#d64545]">{error}</p>}
    </div>
  );
}
