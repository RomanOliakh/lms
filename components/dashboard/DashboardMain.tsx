"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, BookOpen, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type {
  CourseFilter,
  DashboardCourse,
  HeroCourse,
} from "@/components/dashboard/types";

const FILTERS: { key: CourseFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "progress", label: "In progress" },
  { key: "assigned", label: "Assigned" },
  { key: "done", label: "Completed" },
];

function matchesFilter(c: DashboardCourse, f: CourseFilter): boolean {
  switch (f) {
    case "progress":
      return c.status !== "completed";
    case "assigned":
      return c.assigned;
    case "done":
      return c.status === "completed";
    default:
      return true;
  }
}

export default function DashboardMain({
  hero,
  rest,
  totalCount,
  assignedCount,
  companyName,
}: {
  hero: HeroCourse | null;
  rest: DashboardCourse[];
  totalCount: number;
  assignedCount: number;
  companyName: string | null;
}) {
  const [filter, setFilter] = useState<CourseFilter>("all");

  // No courses at all → full empty state (hero + list are both replaced).
  if (totalCount === 0) {
    return (
      <div className="min-w-0">
        <div className="text-center border border-dashed border-n-200 rounded-md px-6 py-[72px]">
          <BookOpen className="w-8 h-8 text-n-300 mx-auto mb-3" strokeWidth={2} />
          <p className="text-sm font-medium text-n-900">No courses yet</p>
          <p className="text-[13px] text-n-400 max-w-[340px] mx-auto mt-1.5 mb-4">
            {companyName
              ? `Courses assigned by ${companyName} will appear here automatically. Meanwhile you can explore the catalog.`
              : "Courses assigned to you will appear here automatically. Meanwhile you can explore the catalog."}
          </p>
          <Link href="/courses" className={cn(buttonVariants())}>
            Browse catalog
          </Link>
        </div>
      </div>
    );
  }

  const visible = rest.filter((c) => matchesFilter(c, filter));

  return (
    <div className="flex flex-col gap-3.5 min-w-0">
      {hero && <HeroCard hero={hero} />}

      {rest.length > 0 && (
        <>
          <div className="mt-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-n-900">
              My courses
            </h1>
            <p className="text-[13px] text-n-400 mt-0.5">
              {totalCount} course{totalCount === 1 ? "" : "s"}
              {assignedCount > 0 && companyName
                ? ` · ${assignedCount} assigned by ${companyName}`
                : ""}
            </p>
          </div>

          <div className="flex gap-1.5 flex-wrap">
            {FILTERS.map(({ key, label }) => {
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center h-[26px] px-3 rounded-2xl text-xs font-medium transition-colors border",
                    active
                      ? "bg-lms-accent text-white border-transparent"
                      : "bg-transparent text-n-500 border-n-200 hover:text-n-700"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {visible.length > 0 ? (
            <div className="flex flex-col gap-2.5">
              {visible.map((c) => (
                <CourseRow key={c.courseId} course={c} />
              ))}
            </div>
          ) : (
            <p className="text-[13px] text-n-400 py-2">
              No courses match this filter.
            </p>
          )}
        </>
      )}
    </div>
  );
}

function HeroCard({ hero }: { hero: HeroCourse }) {
  const started = hero.status === "in_progress";
  const eyebrow = started
    ? "Continue where you left off"
    : "Start your next course";
  const cta = started ? "Continue →" : "Start →";
  const heroTitle = hero.nextLessonTitle
    ? `${hero.title} — ${hero.nextLessonTitle}`
    : hero.title;

  return (
    // Hero keeps a light accent background in BOTH themes (--a-50 is not flipped
    // in .dark), so its text uses fixed dark literals rather than neutral tokens
    // that would flip to near-white and vanish. Matches the design prototype.
    <div className="flex gap-5 p-5 border border-lms-accent-100 rounded-md bg-lms-accent-50 shadow-1">
      {hero.thumbnailUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={hero.thumbnailUrl}
          alt={hero.title}
          className="w-[148px] h-24 object-cover rounded-sm shrink-0"
        />
      ) : (
        <div className="w-[148px] h-24 rounded-sm bg-n-100 shrink-0" />
      )}
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-lms-accent">
          {eyebrow}
        </p>
        <p className="text-base font-semibold tracking-tight text-[oklch(18%_0.01_80)]">
          {heroTitle}
        </p>
        <div className="flex items-center gap-2.5">
          <Progress value={hero.pct} className="flex-1 max-w-[280px]" />
          <span className="text-xs text-[oklch(62%_0.009_80)] shrink-0">
            {hero.completed} / {hero.total} lessons
          </span>
        </div>
        <div className="flex items-center gap-3 mt-0.5">
          <Link
            href={hero.learnHref}
            className={cn(buttonVariants({ size: "sm" }))}
          >
            {cta}
          </Link>
          {hero.dueLabel && (
            <span
              className={cn(
                "text-xs",
                hero.overdue
                  ? "text-danger font-semibold"
                  : "text-[oklch(48%_0.01_80)]"
              )}
            >
              due {hero.dueLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function CourseRow({ course: c }: { course: DashboardCourse }) {
  const completed = c.status === "completed";

  return (
    <div
      className={cn(
        "flex gap-4 p-4 border border-n-200 rounded-md bg-n-0",
        !completed && "shadow-1"
      )}
    >
      {c.thumbnailUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={c.thumbnailUrl}
          alt={c.title}
          className="w-20 h-[60px] object-cover rounded-sm shrink-0"
        />
      ) : (
        <div className="w-20 h-[60px] rounded-sm bg-n-100 shrink-0" />
      )}

      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-semibold text-n-900">{c.title}</span>
          {completed ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
              <Check className="w-3 h-3" strokeWidth={2.5} />
              Completed
            </span>
          ) : (
            <>
              {c.assigned && <Badge variant="secondary">Assigned</Badge>}
              {c.overdue && c.dueLabel && (
                <Badge variant="destructive">Overdue · due {c.dueLabel}</Badge>
              )}
            </>
          )}
        </div>
        <div className="flex items-center gap-2.5">
          <Progress value={c.pct} className="flex-1" />
          <span className="text-xs text-n-400 shrink-0">
            {c.completed} / {c.total} lessons
            {!completed && !c.overdue && c.dueLabel ? ` · due ${c.dueLabel}` : ""}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {completed ? (
          <>
            <Link
              href={c.learnHref}
              className={cn(buttonVariants({ size: "sm", variant: "outline" }))}
            >
              Review
            </Link>
            {/* Streams a PDF from /api/certificate — plain <a>, not next/link. */}
            <a
              href={`/api/certificate?courseId=${c.courseId}`}
              className={cn(buttonVariants({ size: "sm", variant: "outline" }))}
            >
              <Award className="w-3.5 h-3.5" />
              Certificate
            </a>
          </>
        ) : (
          <Link
            href={c.learnHref}
            className={cn(buttonVariants({ size: "sm" }))}
          >
            {c.status === "not_started" ? "Start →" : "Continue →"}
          </Link>
        )}
      </div>
    </div>
  );
}
