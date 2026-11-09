import type { Activity, Category, Event, School } from "@/lib/data";

/* ---------- Club page ---------- */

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
  logo?: string;
  /** Uploaded cover photo (data URL). Without one, the hero uses `theme`. */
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

export type ApplicationState = "pending" | "ok" | "no";

export type Application = {
  id: string;
  /** ISO date-time */
  submittedAt: string;
  name: string;
  school: string;
  state: ApplicationState;
  note: string;
  /** Each answer keeps the question's label, so later form edits don't scramble old applications. */
  answers: { qid: string; core?: CoreKey; label: string; value: Answer }[];
  /** Member created when this application was approved. */
  memberId?: string;
};

/* ---------- Members ---------- */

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
};

/* ---------- Attendance ---------- */

export type Mark = "present" | "late" | "excused" | "absent";

export type Meeting = {
  id: string;
  title: string;
  kind: string;
  /** yyyy-mm-ddThh:mm (local time) */
  date: string;
  place: string;
  marks: Record<string, Mark>;
};

/* ---------- Events ---------- */

export type ClubEvent = Event & { cover?: string };

export type Registrant = { id: string; name: string; phone: string; at: string };

/* ---------- Supabase link ---------- */

// A demo club (static id) matched to its Supabase row by slug.
export type ClubRecord = {
  demoId: string;
  uuid: string;
  logoUrl?: string;
};

/* ---------- Whole club ---------- */

export type ClubState = {
  profile: ClubProfile;
  form: RecruitForm;
  applications: Application[];
  members: Member[];
  roles: string[];
  meetings: Meeting[];
  posts: Post[];
  events: ClubEvent[];
  registrations: Record<string, Registrant[]>;
};
