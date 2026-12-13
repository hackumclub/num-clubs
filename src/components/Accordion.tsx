"use client";
import { useState } from "react";

export default function Accordion({ items }: { items: { title: string; body: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="flex w-full flex-col gap-2">
      {items.map((it, i) => (
        <div key={it.title} className="rounded-[18px] border border-line bg-white px-4 py-3 shadow-card">
          <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex w-full items-center gap-2 text-left font-semibold">
            <span className="flex-1">{it.title}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={open === i ? "/assets/270eb.svg" : "/assets/1c8b9.svg"} alt="" width={20} height={20} />
          </button>
          {open === i && <p className="mt-2 text-sm leading-relaxed">{it.body}</p>}
        </div>
      ))}
    </div>
  );
}
