import { activitiesFor, clubs, events, getClub, joinRequests, schools } from "@/lib/data";
import type {
  Application,
  ClubProfile,
  ClubState,
  FormQuestion,
  Mark,
  Meeting,
  Member,
  MemberStatus,
  Post,
  QuestionType,
  RecruitForm,
} from "@/types/club";

/*
 * Starting data for every club. It is generated from the static data in `data.ts` with a seeded
 * random generator, so the server and the browser build exactly the same club before any edits.
 */

export const yearOptions = ["1-р курс", "2-р курс", "3-р курс", "4-р курс", "Магистр"];
export const defaultRoles = ["Ерөнхийлөгч", "Дэд ерөнхийлөгч", "Нарийн бичиг", "Нярав", "Багийн ахлагч", "Гишүүн"];
export const terms = ["2026 намар", "2027 хавар", "2026–2027 хичээлийн жил"];

/* ---------- Random but repeatable ---------- */

function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

function rng(seed: string) {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(r: () => number, list: readonly T[]) => list[Math.floor(r() * list.length)];

/* ---------- Recruitment form ---------- */

const hours = ["1–3 цаг", "4–6 цаг", "7–10 цаг", "10-аас дээш цаг"];

/** Default questions. `core` questions can't be deleted, only reworded or switched off. */
export function coreQuestions(): FormQuestion[] {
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

export function defaultForm(clubName: string): RecruitForm {
  return {
    open: true,
    title: `${clubName}-ийн элсэлтийн анкет`,
    intro: "Анкетаа үнэн зөв бөглөнө үү. Клубын ерөнхийлөгч хүсэлтийг шалгаад 3 хоногийн дотор хариу өгнө.",
    deadline: "",
    successMessage: "Клубын ерөнхийлөгч хүсэлтийг шалгаад 3 хоногийн дотор хариу өгнө.",
    questions: [
      ...coreQuestions(),
      { id: "q-exp", label: "Өмнө нь ижил төстэй байгууллагад ажиллаж байсан уу?", type: "long", required: false },
      { id: "q-skill", label: "Таны давуу тал, ур чадвар?", type: "long", required: true },
      { id: "q-idea", label: "Өөрийн санал болгох санаа, төсөл байна уу?", type: "long", required: false },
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

/* ---------- Members ---------- */

const givenNames = [
  "Энхжин", "Тэмүүжин", "Номин", "Мөнхбат", "Анужин", "Хулан", "Сарнай", "Билгүүн", "Тэмүүлэн", "Оюунчимэг",
  "Мөнхзул", "Батзориг", "Ариунаа", "Гэрэлт", "Хонгорзул", "Төгөлдөр", "Нандин", "Ананд", "Золбоо", "Уянга",
  "Эрдэнэ", "Сондор", "Мишээл", "Дөлгөөн", "Энхтөр", "Ганзориг", "Нармандах", "Солонго", "Бямбасүрэн", "Цэлмэг",
  "Түвшин", "Отгонбаяр", "Марал", "Хүслэн", "Индра", "Батбаяр", "Ундрал", "Мандах", "Пүрэвсүрэн", "Ивээл",
];
const initials = ["Б.", "Г.", "Д.", "Ц.", "Н.", "О.", "Т.", "Э.", "С.", "Х.", "М.", "Л.", "Ж.", "А.", "Ч.", "Р.", "П.", "Ш.", "Ү.", "Я."];
const leaders = ["Ерөнхийлөгч", "Дэд ерөнхийлөгч", "Нарийн бичиг", "Нярав", "Багийн ахлагч", "Багийн ахлагч"];

function seedMembers(clubId: string, count: number, school: string): Member[] {
  const r = rng(`${clubId}:members`);
  const used = new Set<string>();
  const list: Member[] = [];
  for (let i = 0; i < count; i++) {
    let name = "";
    for (let tries = 0; tries < 6; tries++) {
      name = `${pick(r, givenNames)} ${pick(r, initials)}`;
      if (!used.has(name)) break;
    }
    if (used.has(name)) name = `${name} ${i}`;
    used.add(name);

    const yearIndex = Math.floor(r() * 4);
    const intake = 26 - yearIndex;
    const roll = r();
    // Leaders stay active; the rest get a realistic mix of states.
    const status: MemberStatus =
      i < leaders.length ? "active" : roll < 0.68 ? "active" : roll < 0.8 ? "probation" : roll < 0.88 ? "leave" : "inactive";
    // Joined in the year they started university (new members: this autumn).
    const joinYear = status === "probation" ? 2026 : 2000 + intake;
    const month = joinYear === 2026 ? 9 + Math.floor(r() * 2) : 1 + Math.floor(r() * 12);

    list.push({
      id: `${clubId}-m${i + 1}`,
      name,
      studentId: `${intake}B1NUM${String(Math.floor(r() * 9000) + 1000)}`,
      school: r() < 0.6 ? school : pick(r, schools),
      year: yearOptions[yearIndex],
      role: i < leaders.length ? leaders[i] : "Гишүүн",
      status,
      leaveTerm: status === "leave" ? pick(r, terms) : "",
      note: "",
      phone: `9${String(Math.floor(r() * 9000000) + 1000000)}`,
      email: "",
      joinedAt: `${joinYear}-${String(month).padStart(2, "0")}-${String(1 + Math.floor(r() * 27)).padStart(2, "0")}`,
    });
  }
  return list;
}

/* ---------- Attendance ---------- */

const meetingDates = ["2026-10-08T18:00", "2026-10-15T18:00", "2026-10-22T18:00", "2026-10-29T18:00"];

function seedMeetings(clubId: string, members: Member[]): Meeting[] {
  const r = rng(`${clubId}:meetings`);
  const chance: Record<MemberStatus, number> = { active: 0.86, probation: 0.72, inactive: 0.15, leave: 0, left: 0 };
  return meetingDates
    .map((date, i) => {
      const marks: Record<string, Mark> = {};
      for (const m of members) {
        if (m.status === "left") continue;
        if (m.status === "leave") {
          marks[m.id] = "excused";
          continue;
        }
        const roll = r();
        const p = chance[m.status];
        marks[m.id] = roll < p * 0.9 ? "present" : roll < p ? "late" : roll < p + 0.04 ? "excused" : "absent";
      }
      return { id: `${clubId}-mt${i + 1}`, title: `Долоо хоногийн хурал #${i + 1}`, kind: "Хурал", date, place: "Клубын өрөө", marks };
    })
    .reverse();
}

/* ---------- Posts ---------- */

function seedPosts(clubId: string, clubName: string): Post[] {
  const posts: Post[] = [
    {
      id: `${clubId}-p1`,
      kind: "notice",
      title: "Намрын элсэлт эхэллээ",
      body: `${clubName} намрын улирлын шинэ гишүүдээ хүлээж байна. Анкетаа бөглөөд 3 хоногийн дотор хариу аваарай.`,
      pinned: true,
      createdAt: "2026-10-01T09:00:00.000Z",
    },
  ];
  if (clubId === "hackum") {
    posts.push(
      {
        id: `${clubId}-p2`,
        kind: "news",
        title: "Tech Meetup амжилттай болж өнгөрлөө",
        body: "87 оюутан оролцож, 5 илтгэгч AI, вэб хөгжүүлэлт, стартапын талаар туршлагаа хуваалцлаа. Дараагийн уулзалт 11-р сард.",
        pinned: false,
        createdAt: "2026-10-19T12:00:00.000Z",
      },
      {
        id: `${clubId}-p3`,
        kind: "notice",
        title: "Hackathon 48-ын багийн бүртгэл",
        body: "Баг бүрдүүлж амжаагүй гишүүд энэ баасан гаригийн хурал дээр баг хайх боломжтой.",
        pinned: false,
        createdAt: "2026-10-27T08:30:00.000Z",
      },
    );
  }
  return posts;
}

/* ---------- Applications ---------- */

function seedApplications(clubId: string): Application[] {
  if (clubId !== "hackum") return [];
  return joinRequests.map((j, i) => {
    const [school, year] = j.school.split(" · ");
    return {
      id: `${clubId}-a${j.id}`,
      submittedAt: `2026-11-0${i + 1}T10:${String(12 + i * 7)}:00.000Z`,
      name: j.name,
      school: j.school,
      state: j.state,
      note: "",
      answers: [
        { qid: "q-name", core: "name", label: "Овог нэр", value: j.name },
        { qid: "q-code", core: "studentId", label: "Оюутны код", value: `2${6 - i}B1NUM0${314 + i * 111}` },
        { qid: "q-school", core: "school", label: "Сургууль", value: school },
        { qid: "q-year", core: "year", label: "Курс", value: year },
        { qid: "q-phone", core: "phone", label: "Холбоо барих утас", value: `99${11 + i}${4520 + i * 7}` },
        { qid: "q-why", core: "motivation", label: "Клубт элсэх болсон шалтгаан юу вэ?", value: j.why },
        { qid: "q-hours", label: "Та клубын үйл ажиллагаанд долоо хоногт хэр их цаг зарцуулж чадах вэ?", value: hours[i % hours.length] },
      ],
    };
  });
}

/* ---------- Whole club ---------- */

function seedProfile(clubId: string): ClubProfile {
  const club = getClub(clubId)!;
  return {
    name: club.name,
    category: club.category,
    school: club.school,
    founded: club.founded,
    desc: club.desc,
    vision: `${club.name} нь ${club.founded} оноос хойш оюутнуудын хамтын нийгэмлэгийг бэхжүүлж, гишүүн бүрийн хөгжилд тууштай дэмжлэг үзүүлнэ.`,
    tags: [...club.tags],
    logo: club.logo,
    theme: "blue",
    requirements: ["МУИС-ийн идэвхтэй оюутан", "Долоо хоногт 3+ цаг гаргах", "3 хоногийн дотор хариу авна"],
    activities: activitiesFor(club.category).map((a) => ({ ...a })),
    socials: { facebook: "", instagram: "", website: "", youtube: "" },
  };
}

const cache = new Map<string, ClubState>();

/** The untouched starting state of a club. Cached, so the same object is returned every time. */
export function seedFor(clubId: string): ClubState {
  const hit = cache.get(clubId);
  if (hit) return hit;
  const club = getClub(clubId);
  if (!club) throw new Error(`Unknown club: ${clubId}`);
  const members = seedMembers(clubId, club.members, club.school);
  const state: ClubState = {
    profile: seedProfile(clubId),
    form: defaultForm(club.name),
    applications: seedApplications(clubId),
    members,
    roles: [...defaultRoles],
    meetings: seedMeetings(clubId, members),
    posts: seedPosts(clubId, club.name),
    events: events.filter((e) => e.clubId === clubId).map((e) => ({ ...e })),
    registrations: {},
  };
  cache.set(clubId, state);
  return state;
}

export const clubIds = clubs.map((c) => c.id);
