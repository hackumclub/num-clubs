import type { Activity, Category } from "@/types/club";

/*
 * Only labels, formatters and starting values live here. Clubs, events, members, forms and the
 * category / school lists are all stored in Supabase.
 */

export const price = (n: number) => (n === 0 ? "Үнэгүй" : `${n.toLocaleString("en-US")}₮`);

export const roleLabel = { client: "Оюутан", "club-admin": "Клубын ерөнхийлөгч", admin: "Админ" } as const;

// Starting "what we do" cards for a new club, by category. The president edits them afterwards.
const activitiesByCategory: Record<string, Activity[]> = {
  "Шинжлэх ухаан": [
    { title: "Tech Meetup", body: "Сар бүр гишүүд болон зочин илтгэгчдийн богино илтгэл." },
    { title: "Workshop", body: "Гар дээр ажиллах практик сургалт, жижиг бүлгээр." },
    { title: "Hackathon", body: "Баг болж 24–48 цагт бүтээгдэхүүн хийх уралдаан." },
    { title: "Төсөл", body: "Улирал бүр бодит төсөл дээр хамтран ажиллана." },
  ],
  Спорт: [
    { title: "Бэлтгэл", body: "Долоо хоногт тогтмол дасгалжуулагчтай бэлтгэл." },
    { title: "Лигийн тоглолт", body: "Их сургуулиудын дунд улирлын лигт оролцоно." },
    { title: "Дотоод тэмцээн", body: "Гишүүдийн дунд сар бүрийн нээлттэй тэмцээн." },
    { title: "Хамт олны арга хэмжээ", body: "Тоглолт үзэх, аялал, баярын үдэшлэг." },
  ],
  Урлаг: [
    { title: "Студийн цаг", body: "Долоо хоног бүр хамтдаа бүтээх нээлттэй цаг." },
    { title: "Мастер класс", body: "Мэргэжлийн уран бүтээлчдийн сургалт." },
    { title: "Тоглолт / Үзэсгэлэн", body: "Улирал бүр гишүүдийн бүтээлийг олонд толилуулна." },
    { title: "Хамтын төсөл", body: "Бусад клубтэй хамтарсан уран бүтээл." },
  ],
};

export const activitiesFor = (category: Category): Activity[] =>
  (activitiesByCategory[category] ?? []).map((a) => ({ ...a }));
