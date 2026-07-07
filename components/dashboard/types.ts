// Shared, serializable view-model types for the student dashboard.
// Dates are pre-formatted on the server (see dashboard/page.tsx) so the client
// never calls toLocaleDateString — avoids server/client hydration mismatches.

export type CourseStatus = "not_started" | "in_progress" | "completed";

export type DashboardCourse = {
  courseId: string;
  slug: string;
  title: string;
  thumbnailUrl: string | null;
  completed: number;
  total: number;
  pct: number;
  status: CourseStatus;
  assigned: boolean;
  /** Pre-formatted dd/mm/yyyy, or null when the course has no deadline. */
  dueLabel: string | null;
  overdue: boolean;
  /** /learn/{first-unfinished-lesson} or /courses/{slug} fallback. */
  learnHref: string;
};

/** The single "next action" card at the top of the main column. */
export type HeroCourse = DashboardCourse & { nextLessonTitle: string | null };

export type CompanyInfo = { name: string; requiredCount: number };

export type Deadline = {
  courseId: string;
  title: string;
  /** Pre-formatted dd/mm (no year), matching the sidebar design. */
  dayMonth: string;
  overdue: boolean;
};

export type Certificate = { courseId: string; title: string };

export type CourseFilter = "all" | "progress" | "assigned" | "done";
