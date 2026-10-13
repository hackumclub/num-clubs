"use client";
import Link from "next/link";
import { useState } from "react";
import { questions } from "@/lib/data";

const hours = ["1–3 цаг", "4–6 цаг", "7–10 цаг", "10-аас дээш цаг"];

export default function ApplyForm({ clubId }: { clubId: string }) {
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <div role="status" className="w-full rounded-lg bg-white p-10 text-center">
        <p className="text-2xl font-semibold">Таны хүсэлт илгээгдлээ</p>
        <p className="mt-2 text-mute">Клубын ерөнхийлөгч хүсэлтийг шалгаад 3 хоногийн дотор хариу өгнө.</p>
        <Link href={`/clubs/${clubId}`} className="btn-ghost mt-6">Клуб руу буцах</Link>
      </div>
    );
  return (
    <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="flex w-full flex-col gap-6 rounded-lg bg-white p-6">
      {questions.map((q, i) => (
        <div key={q} className="flex flex-col gap-2">
          <label htmlFor={`q${i}`} className="flex gap-1 text-base"><span>{i + 1}.</span> {q}</label>
          {i === 8 ? (
            <select id={`q${i}`} required defaultValue="" className="input">
              <option value="" disabled>Сонгох</option>
              {hours.map((h) => <option key={h}>{h}</option>)}
            </select>
          ) : i < 3 ? (
            <input id={`q${i}`} required className="input" />
          ) : (
            <textarea id={`q${i}`} required rows={3} className="input resize-none" />
          )}
        </div>
      ))}
      <button className="btn w-full">Хүсэлт илгээх</button>
    </form>
  );
}
