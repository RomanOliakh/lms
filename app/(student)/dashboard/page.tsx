import { createClient } from "@/lib/supabase/server";
import DashboardMain from "@/components/dashboard/DashboardMain";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import type {
  Certificate,
  CompanyInfo,
  CourseStatus,
  DashboardCourse,
  Deadline,
  HeroCourse,
} from "@/components/dashboard/types";

// dd/mm/yyyy — deterministic, formatted server-side to avoid hydration mismatch.
function fmtFull(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// dd/mm — used by the sidebar Deadlines card.
function fmtDayMonth(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
  });
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // This is a per-request dynamic Server Component (reads auth cookies), so reading
  // the clock here is intentional — the purity rule targets client render.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();

  // --- Self-enrollments (legacy B2C flow) ---
  const { data: enrollments } = await supabase
    .from("enrollments")
    .select("course_id, enrolled_at, courses(id, slug, title, thumbnail_url)")
    .eq("user_id", user!.id)
    .order("enrolled_at", { ascending: false });

  // --- B2B: courses assigned by the user's company (carry an optional deadline) ---
  const { data: assignments } = await supabase
    .from("course_assignments")
    .select(
      "course_id, due_at, org_id, courses(id, slug, title, thumbnail_url), organization_members!inner(user_id)"
    )
    .eq("organization_members.user_id", user!.id)
    .order("created_at", { ascending: false });

  // --- The user's company (for the sidebar + subtitle) ---
  const { data: memberships } = await supabase
    .from("organization_members")
    .select("org_id, organizations(id, name)")
    .eq("user_id", user!.id)
    .eq("status", "active");

  const membership = memberships?.[0] ?? null;
  const org = (membership?.organizations as unknown as {
    id: string;
    name: string;
  } | null) ?? null;

  type CourseInfo = {
    id: string;
    slug: string;
    title: string;
    thumbnail_url: string | null;
  } | null;

  // Merge: assignments first (they carry a deadline), then self-enrollments; dedupe by course.
  type Merged = {
    courseId: string;
    course: CourseInfo;
    dueAt: string | null;
    assigned: boolean;
  };
  const merged: Merged[] = [];
  const seen = new Set<string>();
  for (const a of assignments ?? []) {
    if (seen.has(a.course_id)) continue;
    seen.add(a.course_id);
    merged.push({
      courseId: a.course_id,
      course: a.courses as unknown as CourseInfo,
      dueAt: a.due_at,
      assigned: true,
    });
  }
  for (const e of enrollments ?? []) {
    if (seen.has(e.course_id)) continue;
    seen.add(e.course_id);
    merged.push({
      courseId: e.course_id,
      course: e.courses as unknown as CourseInfo,
      dueAt: null,
      assigned: false,
    });
  }

  const courseIds = merged.map((m) => m.courseId);

  type LessonRow = { id: string; slug: string; title: string };
  type ModuleRow = { course_id: string; lessons: LessonRow[] };

  // Per course: ordered lessons, completed count, first-unfinished lesson, last activity.
  const lessonsByCourse: Record<string, LessonRow[]> = {};
  const completedSet = new Set<string>();
  const lastTouchedByCourse: Record<string, number> = {};

  if (courseIds.length > 0) {
    const { data: modules } = await supabase
      .from("modules")
      .select("course_id, position, lessons(id, slug, title, position)")
      .in("course_id", courseIds)
      .order("position")
      .order("position", { referencedTable: "lessons" });

    const typedModules = (modules ?? []) as unknown as ModuleRow[];
    const lessonToCourse: Record<string, string> = {};
    for (const mod of typedModules) {
      if (!lessonsByCourse[mod.course_id]) lessonsByCourse[mod.course_id] = [];
      for (const l of mod.lessons) {
        lessonsByCourse[mod.course_id].push(l);
        lessonToCourse[l.id] = mod.course_id;
      }
    }

    const allLessonIds = Object.keys(lessonToCourse);
    const { data: progressRows } = await supabase
      .from("lesson_progress")
      .select("lesson_id, completed, updated_at")
      .eq("user_id", user!.id)
      .in("lesson_id", allLessonIds);

    for (const p of progressRows ?? []) {
      if (p.completed) completedSet.add(p.lesson_id);
      const cid = lessonToCourse[p.lesson_id];
      if (cid && p.updated_at) {
        const t = Date.parse(p.updated_at);
        if (!lastTouchedByCourse[cid] || t > lastTouchedByCourse[cid]) {
          lastTouchedByCourse[cid] = t;
        }
      }
    }
  }

  // --- Build the per-course view models ---
  const courses: (DashboardCourse & {
    nextLessonTitle: string | null;
    lastTouched: number;
  })[] = [];

  for (const m of merged) {
    if (!m.course) continue;
    const lessons = lessonsByCourse[m.courseId] ?? [];
    const total = lessons.length;
    const completed = lessons.filter((l) => completedSet.has(l.id)).length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    const firstUnfinished = lessons.find((l) => !completedSet.has(l.id));
    const continueLesson = firstUnfinished ?? lessons[0];

    const status: CourseStatus =
      total > 0 && completed === total
        ? "completed"
        : completed > 0
          ? "in_progress"
          : "not_started";

    const overdue =
      !!m.dueAt && pct < 100 && Date.parse(m.dueAt) < now;

    courses.push({
      courseId: m.courseId,
      slug: m.course.slug,
      title: m.course.title,
      thumbnailUrl: m.course.thumbnail_url,
      completed,
      total,
      pct,
      status,
      assigned: m.assigned,
      dueLabel: m.dueAt ? fmtFull(m.dueAt) : null,
      overdue,
      learnHref: continueLesson
        ? `/learn/${continueLesson.slug}`
        : `/courses/${m.course.slug}`,
      nextLessonTitle: continueLesson?.title ?? null,
      lastTouched: lastTouchedByCourse[m.courseId] ?? 0,
    });
  }

  // --- Hero = the single next action ---
  // Prefer in-progress courses (most recently touched), then a not-started course.
  // If everything is complete, there is no hero — all courses fall into the list.
  const incomplete = courses.filter((c) => c.status !== "completed");
  incomplete.sort((a, b) => {
    const aStarted = a.status === "in_progress" ? 0 : 1;
    const bStarted = b.status === "in_progress" ? 0 : 1;
    if (aStarted !== bStarted) return aStarted - bStarted;
    return b.lastTouched - a.lastTouched; // stable: keeps merge order on ties
  });
  const heroSource = incomplete[0] ?? null;

  const hero: HeroCourse | null = heroSource
    ? { ...heroSource }
    : null;
  const rest: DashboardCourse[] = courses.filter(
    (c) => c.courseId !== heroSource?.courseId
  );

  // --- Sort the list: overdue → in-progress/not-started → completed ---
  const sortKey = (c: DashboardCourse) =>
    c.status === "completed" ? 2 : c.overdue ? 0 : 1;
  rest.sort((a, b) => sortKey(a) - sortKey(b));

  // --- Sidebar derivations ---
  const totalCount = courses.length;
  const assignedCount = courses.filter((c) => c.assigned).length;

  const company: CompanyInfo | null = org
    ? { name: org.name, requiredCount: assignedCount }
    : null;

  const deadlineTuples: { d: Deadline; ts: number }[] = [];
  for (const m of merged) {
    if (!m.dueAt) continue;
    const c = courses.find((x) => x.courseId === m.courseId);
    if (!c || c.pct >= 100) continue;
    deadlineTuples.push({
      d: {
        courseId: m.courseId,
        title: c.title,
        dayMonth: fmtDayMonth(m.dueAt),
        overdue: c.overdue,
      },
      ts: Date.parse(m.dueAt),
    });
  }
  deadlineTuples.sort((a, b) => a.ts - b.ts);
  const deadlines: Deadline[] = deadlineTuples.map((t) => t.d);

  const certificates: Certificate[] = courses
    .filter((c) => c.status === "completed")
    .map((c) => ({ courseId: c.courseId, title: c.title }));

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-[1fr_272px] gap-7 items-start">
      <DashboardMain
        hero={hero}
        rest={rest}
        totalCount={totalCount}
        assignedCount={assignedCount}
        companyName={org?.name ?? null}
      />
      <DashboardSidebar
        company={company}
        deadlines={deadlines}
        certificates={certificates}
      />
    </div>
  );
}
