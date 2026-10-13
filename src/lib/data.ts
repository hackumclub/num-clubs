export type Category = "Спорт" | "Урлаг" | "Шинжлэх ухаан";
export type School = "БС" | "ИТС" | "МТЭС" | "УТСОУХНУС" | "ХЗС" | "ШУС";

export const categories: Category[] = ["Спорт", "Урлаг", "Шинжлэх ухаан"];
export const schools: School[] = ["БС", "ИТС", "МТЭС", "УТСОУХНУС", "ХЗС", "ШУС"];

export type Club = {
  id: string;
  name: string;
  category: Category;
  school: School;
  members: number;
  founded: number;
  tags: string[];
  desc: string;
  logo?: string;
  status: "Идэвхтэй" | "Хүлээгдэж буй";
};

export const clubs: Club[] = [
  { id: "hackum", name: "Hackum students club", category: "Шинжлэх ухаан", school: "ИТС", members: 214, founded: 2019, tags: ["Програмчлал", "Hackathon", "Open source"], desc: "Програмчлал сонирхогч оюутнуудын нийгэмлэг. Сар бүр техникийн уулзалт, улирал бүр hackathon зохион байгуулдаг.", logo: "/assets/52aa6.png", status: "Идэвхтэй" },
  { id: "robotics", name: "Робот технологийн клуб", category: "Шинжлэх ухаан", school: "МТЭС", members: 96, founded: 2017, tags: ["Arduino", "Дрон", "3D хэвлэл"], desc: "Робот, дрон, суулгагдсан системийн төсөл дээр хамтран ажилладаг баг.", status: "Идэвхтэй" },
  { id: "basketball", name: "Сагсан бөмбөгийн клуб", category: "Спорт", school: "БС", members: 128, founded: 2012, tags: ["Лиг", "Бэлтгэл", "Тэмцээн"], desc: "Долоо хоногт гурван удаа бэлтгэл хийж, их сургуулиудын лигт өрсөлддөг.", status: "Идэвхтэй" },
  { id: "chess", name: "Шатрын клуб", category: "Спорт", school: "ШУС", members: 58, founded: 2015, tags: ["Блиц", "Сургалт"], desc: "Анхан шатнаас мастер түвшин хүртэлх шатарчдад зориулсан тоглолт, сургалт.", status: "Идэвхтэй" },
  { id: "theatre", name: "Жүжиглэхүйн клуб", category: "Урлаг", school: "ХЗС", members: 74, founded: 2014, tags: ["Жүжиг", "Зохиол", "Тайз"], desc: "Улирал бүр нэг бүрэн хэмжээний тоглолт толилуулдаг оюутны театр.", status: "Идэвхтэй" },
  { id: "photo", name: "Гэрэл зургийн клуб", category: "Урлаг", school: "УТСОУХНУС", members: 83, founded: 2016, tags: ["Film", "Гудамжны зураг"], desc: "Хотын гудамжаар зургийн аян хийж, жил бүр үзэсгэлэн гаргадаг.", status: "Идэвхтэй" },
  { id: "astro", name: "Одон орны клуб", category: "Шинжлэх ухаан", school: "ШУС", members: 41, founded: 2020, tags: ["Телескоп", "Одот огторгуй"], desc: "Хоёр долоо хоног тутам нийслэлээс гарч од ажиглах аялал зохион байгуулдаг.", status: "Идэвхтэй" },
  { id: "dance", name: "Бүжгийн клуб", category: "Урлаг", school: "БС", members: 67, founded: 2018, tags: ["Хип хоп", "Уламжлалт"], desc: "Орчин үеийн болон уламжлалт бүжгийн студи, оюутны наадамд тогтмол оролцдог.", status: "Хүлээгдэж буй" },
  { id: "football", name: "Хөлбөмбөгийн клуб", category: "Спорт", school: "МТЭС", members: 152, founded: 2010, tags: ["Лиг", "Талбай"], desc: "Хаврын болон намрын лигт оролцдог, нээлттэй сонгон шалгаруулалттай баг.", status: "Идэвхтэй" },
];

export type Event = {
  id: string;
  title: string;
  clubId: string;
  date: string;
  place: string;
  price: number;
  seats: number;
  taken: number;
  desc: string;
};

export const events: Event[] = [
  { id: "tech-meetup", title: "Tech Meetup", clubId: "hackum", date: "2026.10.18 18:00", place: "ИТС, 3-р байр 204", price: 0, seats: 120, taken: 87, desc: "Оюутан, ажилтнуудын богино илтгэл, networking. Шинэ гишүүд тавтай морилно уу." },
  { id: "hackathon", title: "Hackathon 48", clubId: "hackum", date: "2026.11.07 09:00", place: "Номын сангийн танхим", price: 10000, seats: 200, taken: 164, desc: "48 цагийн турш баг болж бүтээгдэхүүн хийх уралдаан. Шилдэг гурван багт шагнал гардуулна." },
  { id: "workshop", title: "Arduino Workshop", clubId: "robotics", date: "2026.10.24 14:00", place: "МТЭС лаборатори", price: 5000, seats: 30, taken: 28, desc: "Эхлэн суралцагчдад зориулсан гар хөдөлгөөний сургалт. Багаж хэрэгслийг клуб хангана." },
  { id: "knowledge-day", title: "Мэдлэгийн өдөр", clubId: "astro", date: "2026.11.02 11:00", place: "Төв талбай", price: 0, seats: 300, taken: 112, desc: "Телескопоор наранд ажиглалт хийж, одон орны үндсийг тайлбарлана." },
  { id: "pitch-night", title: "Pitch Night", clubId: "hackum", date: "2026.11.14 19:00", place: "Хурлын төв", price: 3000, seats: 80, taken: 41, desc: "Оюутны стартап багууд хөрөнгө оруулагчдад санаагаа танилцуулна." },
  { id: "quiz-night", title: "Quiz Night", clubId: "chess", date: "2026.10.30 18:30", place: "Оюутны төв кафе", price: 2000, seats: 60, taken: 60, desc: "Зургаан сургуулийн багууд өрсөлдөх ерөнхий мэдлэгийн тэмцээн." },
  { id: "photo-walk", title: "Photo Walk", clubId: "photo", date: "2026.10.26 10:00", place: "Сүхбаатарын талбай", price: 0, seats: 40, taken: 19, desc: "Хотын төвөөр хоёр цагийн зургийн аян. Камер, утас хоёул болно." },
  { id: "derby", title: "Сургуулийн дерби", clubId: "basketball", date: "2026.11.21 17:00", place: "Спорт цогцолбор", price: 5000, seats: 500, taken: 233, desc: "БС болон МТЭС-ийн багуудын жилийн томоохон тоглолт." },
  { id: "stage", title: "Намрын тоглолт", clubId: "theatre", date: "2026.12.05 18:00", place: "Соёлын төв", price: 8000, seats: 250, taken: 90, desc: "Клубын гишүүдийн найруулсан шинэ жүжгийн нээлт." },
];

export const questions = [
  "Таны овог нэр, оюутны код?",
  "Аль сургууль, хэддүгээр курс вэ?",
  "Холбоо барих утасны дугаар?",
  "Клубт элсэх болсон шалтгаан юу вэ?",
  "Өмнө нь ижил төстэй байгууллагад ажиллаж байсан уу?",
  "Таны давуу тал, ур чадвар?",
  "Клубын аль чиглэлээр хөгжихийг хүсэж байна вэ?",
  "Өөрийн санал болгох санаа, төсөл байна уу?",
  "Та клубын үйл ажиллагаанд долоо хоногт хэр их цаг зарцуулж чадах вэ?",
];

export const getClub = (id: string) => clubs.find((c) => c.id === id);
export const getEvent = (id: string) => events.find((e) => e.id === id);
export const price = (n: number) => (n === 0 ? "Үнэгүй" : `${n.toLocaleString("en-US")}₮`);

export type Review = { id: string; clubId: string; rating: number; title: string; body: string; author: string; avatar: string };

export const reviews: Review[] = [
  { id: "r1", clubId: "hackum", rating: 5, title: "Мэргэжлийн замаа эндээс эхэлсэн", body: "Hackathon-оор анхны багаа олж, одоо тэр багтайгаа хамт стартап ажиллуулж байна.", author: "Г. Энхжин", avatar: "/assets/0a9bd.png" },
  { id: "r2", clubId: "hackum", rating: 5, title: "Сайхан орчин, чадварлаг ахлагч нар", body: "Долоо хоног бүр шинэ зүйл сурдаг. Ахлах курсийн оюутнууд ихэд тусалдаг.", author: "Б. Тэмүүжин", avatar: "/assets/0a9bd.png" },
  { id: "r3", clubId: "hackum", rating: 4, title: "Төсөл дээр ажиллах боломж", body: "Бодит төсөл дээр ажиллаж, CV-даа нэмэх туршлага олсон. Цагийн хуваарь бага зэрэг ачаалалтай.", author: "О. Номин", avatar: "/assets/0a9bd.png" },
  { id: "r4", clubId: "hackum", rating: 5, title: "Networking-д гайхалтай", body: "Tech Meetup дээр танилцсан хүмүүсээрээ дамжуулан дадлагын газар олсон.", author: "Д. Мөнхбат", avatar: "/assets/0a9bd.png" },
  { id: "r5", clubId: "hackum", rating: 4, title: "Шинээр эхлэгчдэд тохиромжтой", body: "Програмчлалын мэдлэггүй орсон ч mentor-оор дамжуулан хурдан суралцсан.", author: "Ц. Анужин", avatar: "/assets/0a9bd.png" },
  { id: "r6", clubId: "hackum", rating: 5, title: "Найз нөхөд олсон", body: "Академик амьдралаас гадуур маш хөгжилтэй нийгэмлэг. Бүх хүнд санал болгоно.", author: "Н. Хулан", avatar: "/assets/0a9bd.png" },
];

export type Activity = { title: string; body: string };

// What each kind of club usually does, shown on the club page.
const activitiesByCategory: Record<Category, Activity[]> = {
  "Шинжлэх ухаан": [
    { title: "Tech Meetup", body: "Сар бүр гишүүд болон зочин илтгэгчдийн богино илтгэл." },
    { title: "Workshop", body: "Гар дээр ажиллах практик сургалт, жижиг бүлгээр." },
    { title: "Hackathon", body: "Баг болж 24–48 цагт бүтээгдэхүүн хийх уралдаан." },
    { title: "Төсөл", body: "Улирал бүр бодит төсөл дээр хамтран ажиллана." },
    { title: "Mentor хөтөлбөр", body: "Ахлах курсийнхан шинэ гишүүдийг дагуулж сургана." },
    { title: "Quiz Night", body: "Сэдэвчилсэн мэдлэгийн тэмцээн, найрсаг уур амьсгалд." },
  ],
  Спорт: [
    { title: "Бэлтгэл", body: "Долоо хоногт тогтмол дасгалжуулагчтай бэлтгэл." },
    { title: "Лигийн тоглолт", body: "Их сургуулиудын дунд улирлын лигт оролцоно." },
    { title: "Дотоод тэмцээн", body: "Гишүүдийн дунд сар бүрийн нээлттэй тэмцээн." },
    { title: "Сонгон шалгаруулалт", body: "Улирлын эхэнд үндсэн багийн шалгаруулалт." },
    { title: "Фитнесс өдөр", body: "Бие бялдрын ерөнхий бэлтгэл, сунгалт." },
    { title: "Хамт олны арга хэмжээ", body: "Тоглолт үзэх, аялал, баярын үдэшлэг." },
  ],
  Урлаг: [
    { title: "Студийн цаг", body: "Долоо хоног бүр хамтдаа бүтээх нээлттэй цаг." },
    { title: "Мастер класс", body: "Мэргэжлийн уран бүтээлчдийн сургалт." },
    { title: "Тоглолт / Үзэсгэлэн", body: "Улирал бүр гишүүдийн бүтээлийг олонд толилуулна." },
    { title: "Хамтын төсөл", body: "Бусад клубтэй хамтарсан уран бүтээл." },
    { title: "Шүүмжийн үдэш", body: "Бие биеийнхээ бүтээлд санал солилцоно." },
    { title: "Аян", body: "Хотоос гадагш урлагийн аялал, сэдэвт өдөрлөг." },
  ],
};

export const activitiesFor = (category: Category) => activitiesByCategory[category];

export type JoinRequest = { id: number; name: string; school: string; why: string; state: "pending" | "ok" | "no" };

/** Demo join requests for the club the demo club president runs. */
export const joinRequests: JoinRequest[] = [
  { id: 1, name: "Мөнхзул Б.", school: "ИТС · 1-р курс", why: "Hackathon-д оролцож, баг болж ажиллах туршлага олмоор байна.", state: "pending" },
  { id: 2, name: "Тэмүүлэн Ц.", school: "МТЭС · 2-р курс", why: "Open source төслүүдэд хувь нэмэр оруулахыг хүсэж байна.", state: "pending" },
  { id: 3, name: "Оюунчимэг Н.", school: "ШУС · 3-р курс", why: "Өгөгдлийн шинжилгээний чиглэлээр найз нөхөдтэй болох.", state: "pending" },
];

/** The club the demo club president runs. */
export const presidentClubId = "hackum";

export const roleLabel = { client: "Оюутан", "club-admin": "Клубын ерөнхийлөгч", admin: "Админ" } as const;
