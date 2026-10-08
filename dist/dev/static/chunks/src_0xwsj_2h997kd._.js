(()=>{"use strict";(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/components/HeroSearch.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>HeroSearch
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/data.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
function HeroSearch() {
    _s();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const [q, setQ] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "mx-auto flex w-full max-w-[832px] flex-col items-center justify-between gap-5 lg:flex-row",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                className: "w-full lg:max-w-[327px]",
                onSubmit: (e)=>{
                    e.preventDefault();
                    router.push(`/clubs?q=${encodeURIComponent(q)}`);
                },
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                    value: q,
                    onChange: (e)=>setQ(e.target.value),
                    "aria-label": "Клуб хайх",
                    placeholder: "Клуб хайх…",
                    className: "h-10 w-full rounded-full bg-white px-5 text-sm text-ink placeholder:text-mute focus:outline-2 focus:outline-offset-2 focus:outline-white"
                }, void 0, false, {
                    fileName: "[project]/src/components/HeroSearch.tsx",
                    lineNumber: 18,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/HeroSearch.tsx",
                lineNumber: 11,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex flex-wrap justify-center gap-2",
                children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$data$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["categories"].map((c)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        onClick: ()=>router.push(`/clubs?cat=${encodeURIComponent(c)}`),
                        className: "h-8 rounded-full border border-white/60 px-4 text-sm text-white transition-colors hover:bg-white hover:text-ink",
                        children: c
                    }, c, false, {
                        fileName: "[project]/src/components/HeroSearch.tsx",
                        lineNumber: 28,
                        columnNumber: 11
                    }, this))
            }, void 0, false, {
                fileName: "[project]/src/components/HeroSearch.tsx",
                lineNumber: 26,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/HeroSearch.tsx",
        lineNumber: 10,
        columnNumber: 5
    }, this);
}
_s(HeroSearch, "7hJF/XteYh5V7mnl1NWO3eswunI=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = HeroSearch;
var _c;
__turbopack_context__.k.register(_c, "HeroSearch");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/Reveal.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Reveal
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
function Reveal({ children, className = "", delay = 0 }) {
    _s();
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [visible, setVisible] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Reveal.useEffect": ()=>{
            const element = ref.current;
            if (!element) return;
            const observer = new IntersectionObserver({
                "Reveal.useEffect": ([entry])=>{
                    if (entry.isIntersecting) {
                        setVisible(true);
                        observer.disconnect();
                    }
                }
            }["Reveal.useEffect"], {
                threshold: 0.12
            });
            observer.observe(element);
            return ({
                "Reveal.useEffect": ()=>observer.disconnect()
            })["Reveal.useEffect"];
        }
    }["Reveal.useEffect"], []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        ref: ref,
        className: `scroll-reveal ${visible ? "is-visible" : ""} ${className}`,
        style: {
            transitionDelay: `${delay}ms`
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/src/components/Reveal.tsx",
        lineNumber: 38,
        columnNumber: 5
    }, this);
}
_s(Reveal, "F7BtIAxVh3vOWU1Jr24RYsj9CHc=");
_c = Reveal;
var _c;
__turbopack_context__.k.register(_c, "Reveal");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/RotatingWord.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>RotatingWord
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
function RotatingWord({ words, interval = 2400 }) {
    _s();
    const [index, setIndex] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "RotatingWord.useEffect": ()=>{
            const timer = window.setInterval({
                "RotatingWord.useEffect.timer": ()=>{
                    setIndex({
                        "RotatingWord.useEffect.timer": (current)=>(current + 1) % words.length
                    }["RotatingWord.useEffect.timer"]);
                }
            }["RotatingWord.useEffect.timer"], interval);
            return ({
                "RotatingWord.useEffect": ()=>window.clearInterval(timer)
            })["RotatingWord.useEffect"];
        }
    }["RotatingWord.useEffect"], [
        interval,
        words.length
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
        className: "rotating-word",
        "aria-live": "polite",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
            children: words[index]
        }, words[index], false, {
            fileName: "[project]/src/components/RotatingWord.tsx",
            lineNumber: 26,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/RotatingWord.tsx",
        lineNumber: 25,
        columnNumber: 5
    }, this);
}
_s(RotatingWord, "c3fuAdVwNN91t4bNS1qBXl5hAWY=");
_c = RotatingWord;
var _c;
__turbopack_context__.k.register(_c, "RotatingWord");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/lib/data.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "categories",
    ()=>categories,
    "clubs",
    ()=>clubs,
    "events",
    ()=>events,
    "getClub",
    ()=>getClub,
    "getEvent",
    ()=>getEvent,
    "price",
    ()=>price,
    "questions",
    ()=>questions,
    "reviews",
    ()=>reviews,
    "schools",
    ()=>schools
]);
const categories = [
    "Спорт",
    "Урлаг",
    "Шинжлэх ухаан"
];
const schools = [
    "БС",
    "ИТС",
    "МТЭС",
    "УТСОУХНУС",
    "ХЗС",
    "ШУС"
];
const clubs = [
    {
        id: "hackum",
        name: "Hackum students club",
        category: "Шинжлэх ухаан",
        school: "ИТС",
        members: 214,
        founded: 2019,
        tags: [
            "Програмчлал",
            "Hackathon",
            "Open source"
        ],
        desc: "Програмчлал сонирхогч оюутнуудын нийгэмлэг. Сар бүр техникийн уулзалт, улирал бүр hackathon зохион байгуулдаг.",
        logo: "/assets/52aa6.png",
        status: "Идэвхтэй"
    },
    {
        id: "robotics",
        name: "Робот технологийн клуб",
        category: "Шинжлэх ухаан",
        school: "МТЭС",
        members: 96,
        founded: 2017,
        tags: [
            "Arduino",
            "Дрон",
            "3D хэвлэл"
        ],
        desc: "Робот, дрон, суулгагдсан системийн төсөл дээр хамтран ажилладаг баг.",
        status: "Идэвхтэй"
    },
    {
        id: "basketball",
        name: "Сагсан бөмбөгийн клуб",
        category: "Спорт",
        school: "БС",
        members: 128,
        founded: 2012,
        tags: [
            "Лиг",
            "Бэлтгэл",
            "Тэмцээн"
        ],
        desc: "Долоо хоногт гурван удаа бэлтгэл хийж, их сургуулиудын лигт өрсөлддөг.",
        status: "Идэвхтэй"
    },
    {
        id: "chess",
        name: "Шатрын клуб",
        category: "Спорт",
        school: "ШУС",
        members: 58,
        founded: 2015,
        tags: [
            "Блиц",
            "Сургалт"
        ],
        desc: "Анхан шатнаас мастер түвшин хүртэлх шатарчдад зориулсан тоглолт, сургалт.",
        status: "Идэвхтэй"
    },
    {
        id: "theatre",
        name: "Жүжиглэхүйн клуб",
        category: "Урлаг",
        school: "ХЗС",
        members: 74,
        founded: 2014,
        tags: [
            "Жүжиг",
            "Зохиол",
            "Тайз"
        ],
        desc: "Улирал бүр нэг бүрэн хэмжээний тоглолт толилуулдаг оюутны театр.",
        status: "Идэвхтэй"
    },
    {
        id: "photo",
        name: "Гэрэл зургийн клуб",
        category: "Урлаг",
        school: "УТСОУХНУС",
        members: 83,
        founded: 2016,
        tags: [
            "Film",
            "Гудамжны зураг"
        ],
        desc: "Хотын гудамжаар зургийн аян хийж, жил бүр үзэсгэлэн гаргадаг.",
        status: "Идэвхтэй"
    },
    {
        id: "astro",
        name: "Одон орны клуб",
        category: "Шинжлэх ухаан",
        school: "ШУС",
        members: 41,
        founded: 2020,
        tags: [
            "Телескоп",
            "Одот огторгуй"
        ],
        desc: "Хоёр долоо хоног тутам нийслэлээс гарч од ажиглах аялал зохион байгуулдаг.",
        status: "Идэвхтэй"
    },
    {
        id: "dance",
        name: "Бүжгийн клуб",
        category: "Урлаг",
        school: "БС",
        members: 67,
        founded: 2018,
        tags: [
            "Хип хоп",
            "Уламжлалт"
        ],
        desc: "Орчин үеийн болон уламжлалт бүжгийн студи, оюутны наадамд тогтмол оролцдог.",
        status: "Хүлээгдэж буй"
    },
    {
        id: "football",
        name: "Хөлбөмбөгийн клуб",
        category: "Спорт",
        school: "МТЭС",
        members: 152,
        founded: 2010,
        tags: [
            "Лиг",
            "Талбай"
        ],
        desc: "Хаврын болон намрын лигт оролцдог, нээлттэй сонгон шалгаруулалттай баг.",
        status: "Идэвхтэй"
    }
];
const events = [
    {
        id: "tech-meetup",
        title: "Tech Meetup",
        clubId: "hackum",
        date: "2026.10.18 18:00",
        place: "ИТС, 3-р байр 204",
        price: 0,
        seats: 120,
        taken: 87,
        desc: "Оюутан, ажилтнуудын богино илтгэл, networking. Шинэ гишүүд тавтай морилно уу."
    },
    {
        id: "hackathon",
        title: "Hackathon 48",
        clubId: "hackum",
        date: "2026.11.07 09:00",
        place: "Номын сангийн танхим",
        price: 10000,
        seats: 200,
        taken: 164,
        desc: "48 цагийн турш баг болж бүтээгдэхүүн хийх уралдаан. Шилдэг гурван багт шагнал гардуулна."
    },
    {
        id: "workshop",
        title: "Arduino Workshop",
        clubId: "robotics",
        date: "2026.10.24 14:00",
        place: "МТЭС лаборатори",
        price: 5000,
        seats: 30,
        taken: 28,
        desc: "Эхлэн суралцагчдад зориулсан гар хөдөлгөөний сургалт. Багаж хэрэгслийг клуб хангана."
    },
    {
        id: "knowledge-day",
        title: "Мэдлэгийн өдөр",
        clubId: "astro",
        date: "2026.11.02 11:00",
        place: "Төв талбай",
        price: 0,
        seats: 300,
        taken: 112,
        desc: "Телескопоор наранд ажиглалт хийж, одон орны үндсийг тайлбарлана."
    },
    {
        id: "pitch-night",
        title: "Pitch Night",
        clubId: "hackum",
        date: "2026.11.14 19:00",
        place: "Хурлын төв",
        price: 3000,
        seats: 80,
        taken: 41,
        desc: "Оюутны стартап багууд хөрөнгө оруулагчдад санаагаа танилцуулна."
    },
    {
        id: "quiz-night",
        title: "Quiz Night",
        clubId: "chess",
        date: "2026.10.30 18:30",
        place: "Оюутны төв кафе",
        price: 2000,
        seats: 60,
        taken: 60,
        desc: "Зургаан сургуулийн багууд өрсөлдөх ерөнхий мэдлэгийн тэмцээн."
    },
    {
        id: "photo-walk",
        title: "Photo Walk",
        clubId: "photo",
        date: "2026.10.26 10:00",
        place: "Сүхбаатарын талбай",
        price: 0,
        seats: 40,
        taken: 19,
        desc: "Хотын төвөөр хоёр цагийн зургийн аян. Камер, утас хоёул болно."
    },
    {
        id: "derby",
        title: "Сургуулийн дерби",
        clubId: "basketball",
        date: "2026.11.21 17:00",
        place: "Спорт цогцолбор",
        price: 5000,
        seats: 500,
        taken: 233,
        desc: "БС болон МТЭС-ийн багуудын жилийн томоохон тоглолт."
    },
    {
        id: "stage",
        title: "Намрын тоглолт",
        clubId: "theatre",
        date: "2026.12.05 18:00",
        place: "Соёлын төв",
        price: 8000,
        seats: 250,
        taken: 90,
        desc: "Клубын гишүүдийн найруулсан шинэ жүжгийн нээлт."
    }
];
const questions = [
    "Таны овог нэр, оюутны код?",
    "Аль сургууль, хэддүгээр курс вэ?",
    "Холбоо барих утасны дугаар?",
    "Клубт элсэх болсон шалтгаан юу вэ?",
    "Өмнө нь ижил төстэй байгууллагад ажиллаж байсан уу?",
    "Таны давуу тал, ур чадвар?",
    "Клубын аль чиглэлээр хөгжихийг хүсэж байна вэ?",
    "Өөрийн санал болгох санаа, төсөл байна уу?",
    "Та клубын үйл ажиллагаанд долоо хоногт хэр их цаг зарцуулж чадах вэ?"
];
const getClub = (id)=>clubs.find((c)=>c.id === id);
const getEvent = (id)=>events.find((e)=>e.id === id);
const price = (n)=>n === 0 ? "Үнэгүй" : `${n.toLocaleString("en-US")}₮`;
const reviews = [
    {
        id: "r1",
        clubId: "hackum",
        rating: 5,
        title: "Мэргэжлийн замаа эндээс эхэлсэн",
        body: "Hackathon-оор анхны багаа олж, одоо тэр багтайгаа хамт стартап ажиллуулж байна.",
        author: "Г. Энхжин",
        avatar: "/assets/0a9bd.png"
    },
    {
        id: "r2",
        clubId: "hackum",
        rating: 5,
        title: "Сайхан орчин, чадварлаг ахлагч нар",
        body: "Долоо хоног бүр шинэ зүйл сурдаг. Ахлах курсийн оюутнууд ихэд тусалдаг.",
        author: "Б. Тэмүүжин",
        avatar: "/assets/0a9bd.png"
    },
    {
        id: "r3",
        clubId: "hackum",
        rating: 4,
        title: "Төсөл дээр ажиллах боломж",
        body: "Бодит төсөл дээр ажиллаж, CV-даа нэмэх туршлага олсон. Цагийн хуваарь бага зэрэг ачаалалтай.",
        author: "О. Номин",
        avatar: "/assets/0a9bd.png"
    },
    {
        id: "r4",
        clubId: "hackum",
        rating: 5,
        title: "Networking-д гайхалтай",
        body: "Tech Meetup дээр танилцсан хүмүүсээрээ дамжуулан дадлагын газар олсон.",
        author: "Д. Мөнхбат",
        avatar: "/assets/0a9bd.png"
    },
    {
        id: "r5",
        clubId: "hackum",
        rating: 4,
        title: "Шинээр эхлэгчдэд тохиромжтой",
        body: "Програмчлалын мэдлэггүй орсон ч mentor-оор дамжуулан хурдан суралцсан.",
        author: "Ц. Анужин",
        avatar: "/assets/0a9bd.png"
    },
    {
        id: "r6",
        clubId: "hackum",
        rating: 5,
        title: "Найз нөхөд олсон",
        body: "Академик амьдралаас гадуур маш хөгжилтэй нийгэмлэг. Бүх хүнд санал болгоно.",
        author: "Н. Хулан",
        avatar: "/assets/0a9bd.png"
    }
];
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);})()

//# sourceMappingURL=src_0xwsj_2h997kd._.js.map