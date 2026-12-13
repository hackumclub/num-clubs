import type { ClubSettings, FormQuestion, QuestionType, RecruitForm } from "@/types/club";

/* Starting values for a club that hasn't saved its own yet. Everything here is editable. */

/**
 * Website shown for a club until its president saves one (club page → "Вэбсайт" button, club admin → Profile → Сошиал).
 * The same value is written to the database by supabase/seed/hackum-website.sql.
 */
export const defaultWebsites: Record<string, string> = {
  "hackum-club": "https://hackum-landing-chi.vercel.app/mn",
};

export const yearOptions = ["1-р курс", "2-р курс", "3-р курс", "4-р курс", "Магистр", "Доктор"];

export const defaultSettings: ClubSettings = {
  roles: ["Ерөнхийлөгч", "Дэд ерөнхийлөгч", "Нарийн бичиг", "Нярав", "Багийн ахлагч", "Гишүүн"],
  terms: ["2026 намар", "2027 хавар", "2026–2027 хичээлийн жил"],
  meetingKinds: ["Хурал", "Бэлтгэл", "Сургалт", "Арга хэмжээ", "Бусад"],
};

const hours = ["1–3 цаг", "4–6 цаг", "7–10 цаг", "10-аас дээш цаг"];

/** Default questions. `core` questions can't be deleted, only reworded or switched off. */
export function coreQuestions(schools: string[]): FormQuestion[] {
  return [
    { id: "q-name", core: "name", label: "Овог нэр", type: "short", required: true },
    { id: "q-code", core: "studentId", label: "Оюутны код", type: "short", required: true, help: "Жишээ: 22B1NUM0123" },
    { id: "q-school", core: "school", label: "Сургууль", type: "select", required: true, options: [...schools] },
    { id: "q-year", core: "year", label: "Курс", type: "select", required: true, options: [...yearOptions] },
    { id: "q-phone", core: "phone", label: "Холбоо барих утас", type: "phone", required: true },
    { id: "q-email", core: "email", label: "Имэйл хаяг", type: "email", required: false, hidden: true },
    { id: "q-why", core: "motivation", label: "Клубт элсэх болсон шалтгаан юу вэ?", type: "long", required: true },
  ];
}

export function defaultForm(clubName: string, schools: string[]): RecruitForm {
  return {
    open: false,
    title: `${clubName}-ийн элсэлтийн анкет`,
    intro: "Анкетаа үнэн зөв бөглөнө үү. Клубын ерөнхийлөгч хүсэлтийг шалгаад хариу өгнө.",
    deadline: "",
    successMessage: "Клубын ерөнхийлөгч хүсэлтийг шалгаад хариу өгнө. Хариуг профайл хуудаснаасаа харна уу.",
    questions: [
      ...coreQuestions(schools),
      { id: "q-skill", label: "Таны давуу тал, ур чадвар?", type: "long", required: false },
      { id: "q-hours", label: "Та клубын үйл ажиллагаанд долоо хоногт хэр их цаг зарцуулж чадах вэ?", type: "select", required: true, options: hours },
    ],
  };
}

/** Ready-made questions the president can add with one click. */
export const questionBank: { label: string; type: QuestionType; options?: string[]; help?: string }[] = [
  { label: "Клубын аль чиглэлээр хөгжихийг хүсэж байна вэ?", type: "long" },
  { label: "Өмнө нь ижил төстэй байгууллагад ажиллаж байсан уу?", type: "long" },
  { label: "Таны давуу тал, ур чадвар?", type: "long" },
  { label: "Өөрийн санал болгох санаа, төсөл байна уу?", type: "long" },
  { label: "Долоо хоногт хэдэн цаг гаргах боломжтой вэ?", type: "select", options: hours },
  { label: "Аль өдрүүдэд хуралд суух боломжтой вэ?", type: "checkbox", options: ["Даваа", "Мягмар", "Лхагва", "Пүрэв", "Баасан", "Бямба", "Ням"] },
  { label: "Таны түвшин", type: "radio", options: ["Анхан", "Дунд", "Ахисан"] },
  { label: "Портфолио / GitHub холбоос", type: "url", help: "Байхгүй бол хоосон үлдээнэ үү" },
  { label: "Төрсөн огноо", type: "date" },
  { label: "Клубын талаар хаанаас мэдсэн бэ?", type: "radio", options: ["Найзаасаа", "Сошиал хуудаснаас", "Сургуулийн зарлалаас", "Бусад"] },
  { label: "Голч дүн (GPA)", type: "number" },
];

export const typeLabel: Record<QuestionType, string> = {
  short: "Богино хариулт",
  long: "Урт хариулт",
  email: "Имэйл",
  phone: "Утасны дугаар",
  number: "Тоо",
  date: "Огноо",
  url: "Холбоос",
  select: "Жагсаалтаас сонгох",
  radio: "Нэг сонголт",
  checkbox: "Олон сонголт",
};

export const choiceTypes: QuestionType[] = ["select", "radio", "checkbox"];

/** Limits shared by the builder, the server action and the database. */
export const FORM_LIMITS = { questions: 60, options: 50, label: 300, help: 300, option: 200, answer: 5000 } as const;
