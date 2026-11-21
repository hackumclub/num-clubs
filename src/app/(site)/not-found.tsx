import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-4 px-5 py-24 text-center">
      <p className="text-2xl font-semibold">Хуудас олдсонгүй</p>
      <p className="text-mute">Холбоос буруу эсвэл устгагдсан байж магадгүй.</p>
      <div className="flex gap-2">
        <Link href="/clubs" className="btn">Клубууд</Link>
        <Link href="/" className="btn-ghost">Нүүр хуудас</Link>
      </div>
    </div>
  );
}
