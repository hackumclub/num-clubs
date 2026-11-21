/*
 * Shapes the UI works with. Rows from Supabase are mapped into these in `src/lib/clubs/mappers.ts`.
 * Image fields hold a storage PATH in the `club-media` bucket (never a URL); render with `clubImageUrl()`.
 */

/* ---------- Lookups (editable by the super admin) ---------- */

export type Category = string;
export type School = string;

export type Lookups = { categories: Category[]; schools: School[] };

/* ---------- Clubs ---------- */

export type ClubStatus = "active" | "pending" | "hidden";

/** A club as cards and lists show it. */
export type Club = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  school: School;
  members: number;
  founded: number;
  tags: string[];
  desc: string;
  /** storage path */
  logo?: string;
  status: ClubStatus;
};

export type Activity = { title: string; body: string };

export type CoverTheme = "blue" | "violet" | "emerald" | "sunset" | "graphite";

export type Socials = { facebook: string; instagram: string; website: string; youtube: string };

/** Everything the club president can change on the public club page. */
export type ClubProfile = {
  name: string;
  category: Category;
  school: School;
  founded: number;
  desc: string;
  vision: string;
  tags: string[];
  /** storage path (clubs.profile_picture) */
  logo?: string;
  /** storage path. Without one, the hero uses `theme`. */
  cover?: string;
  theme: CoverTheme;
  requirements: string[];
  activities: Activity[];
  socials: Socials;
};

/* ---------- Posts and notices ---------- */

export type PostKind = "news" | "notice";

export type Post = {
  id: string;
  kind: PostKind;
  title: string;
  body: string;
  /** storage path */
  image?: string;
  pinned: boolean;
  /** ISO date-time */
  createdAt: string;
};

/* ---------- Recruitment form ---------- */

export type QuestionType =
  | "short"
  | "long"
  | "email"
  | "phone"
  | "number"
  | "date"
  | "url"
  | "select"
  | "radio"
  | "checkbox";

/** Default questions every form has. They can be reworded or switched off, never deleted. */
export type CoreKey = "name" | "studentId" | "school" | "year" | "phone" | "email" | "motivation";

export type FormQuestion = {
  id: string;
  label: string;
  type: QuestionType;
  required: boolean;
  help?: string;
  options?: string[];
  core?: CoreKey;
  hidden?: boolean;
};

export type RecruitForm = {
  open: boolean;
  title: string;
  intro: string;
  /** yyyy-mm-dd, or "" for no deadline */
  deadline: string;
  successMessage: string;
  questions: FormQuestion[];
};

export type Answer = string | string[];

export type ApplicationState = "pending" | "ok" | "no" | "withdrawn";

export type ApplicationAnswer = { qid: string; core?: CoreKey; label: string; value: Answer };

export type Application = {
  id: string;
  /** ISO date-time */
  submittedAt: string;
  name: string;
  school: string;
  /** Account email of the applicant (from Supabase Auth). */
  email: string;
  state: ApplicationState;
  note: string;
  /** Each answer keeps the question's label, so later form edits don't scramble old applications. */
  answers: ApplicationAnswer[];
  /** Roster member created when this application was approved. */
  memberId?: string;
};

/** What an applicant sees about their own application. */
export type MyApplication = {
  id: string;
  clubId: string;
  clubSlug: string;
  clubName: string;
  clubLogo?: string;
  state: ApplicationState;
  submittedAt: string;
};

/* ---------- Members (club roster) ---------- */

export type MemberStatus = "active" | "probation" | "leave" | "inactive" | "left";

export type Member = {
  id: string;
  name: string;
  studentId: string;
  school: string;
  year: string;
  role: string;
  status: MemberStatus;
  /** Which term a member on leave (чөлөөтэй) is away for. */
  leaveTerm: string;
  note: string;
  phone: string;
  email: string;
  /** yyyy-mm-dd */
  joinedAt: string;
  /** Set when the member has an account (joined through the anket). */
  userId?: string;
};

/* ---------- Attendance ---------- */

export type Mark = "present" | "late" | "excused" | "absent";

export type Meeting = {
  id: string;
  title: string;
  kind: string;
  /** yyyy-mm-ddThh:mm in Ulaanbaatar time */
  date: string;
  place: string;
  marks: Record<string, Mark>;
};

/* ---------- Events ---------- */

export type ClubEvent = {
  id: string;
  title: string;
  clubId: string;
  /** ISO date-time */
  startsAt: string;
  /** "2026.10.18 18:00" in Ulaanbaatar time, for display */
  date: string;
  place: string;
  price: number;
  seats: number;
  /** Registrations so far. */
  taken: number;
  desc: string;
  /** storage path */
  cover?: string;
};

/** An event with the club it belongs to, for public lists. */
export type EventWithClub = ClubEvent & { club: Pick<Club, "id" | "slug" | "name" | "logo"> };

export type Registrant = { id: string; name: string; phone: string; at: string };

/* ---------- Reviews ---------- */

export type Review = {
  id: string;
  rating: number;
  title: string;
  body: string;
  author: string;
  createdAt: string;
  mine: boolean;
};

/* ---------- Per-club lists the president can edit ---------- */

export type ClubSettings = {
  /** Roles a roster member can have (Ерөнхийлөгч, Гишүүн, ...). */
  roles: string[];
  /** Leave terms offered for members on leave. */
  terms: string[];
  /** Kinds of meetings (Хурал, Бэлтгэл, ...). */
  meetingKinds: string[];
};

/* ---------- Whole club (president dashboard) ---------- */

export type ClubState = {
  profile: ClubProfile;
  status: ClubStatus;
  form: RecruitForm;
  applications: Application[];
  members: Member[];
  settings: ClubSettings;
  meetings: Meeting[];
  posts: Post[];
  events: ClubEvent[];
  registrations: Record<string, Registrant[]>;
};

/** The public club page. */
export type PublicClub = {
  id: string;
  slug: string;
  status: ClubStatus;
  profile: ClubProfile;
  members: number;
  form: RecruitForm;
  posts: Post[];
  events: ClubEvent[];
  reviews: Review[];
};
