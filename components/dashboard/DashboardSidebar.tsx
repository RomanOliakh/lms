import { Award, Building2, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  Certificate,
  CompanyInfo,
  Deadline,
} from "@/components/dashboard/types";

const CARD = "p-4 border border-n-200 rounded-md bg-n-0 shadow-1";
const LABEL =
  "text-[11px] font-semibold uppercase tracking-[0.08em] text-n-400 mb-2.5";

export default function DashboardSidebar({
  company,
  deadlines,
  certificates,
}: {
  company: CompanyInfo | null;
  deadlines: Deadline[];
  certificates: Certificate[];
}) {
  // Nothing to show → render no sidebar at all (main column can go full-width).
  if (!company && deadlines.length === 0 && certificates.length === 0) {
    return null;
  }

  return (
    <aside className="flex flex-col gap-3.5">
      {company && (
        <div className={CARD}>
          <p className={LABEL}>Your company</p>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-lms-accent-50 text-lms-accent shrink-0">
              <Building2 className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-n-900 truncate">
                {company.name}
              </p>
              <p className="text-xs text-n-400">
                {company.requiredCount} required course
                {company.requiredCount === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </div>
      )}

      {deadlines.length > 0 && (
        <div className={CARD}>
          <p className={LABEL}>Deadlines</p>
          <div className="flex flex-col gap-2.5">
            {deadlines.map((d) => (
              <div key={d.courseId} className="flex items-baseline gap-2">
                <span
                  className={cn(
                    "w-1.5 h-1.5 rounded-full shrink-0 relative -top-px",
                    d.overdue ? "bg-danger" : "bg-warn"
                  )}
                />
                <span className="flex-1 min-w-0 text-[13px] text-n-900 truncate">
                  {d.title}
                </span>
                <span
                  className={cn(
                    "text-xs shrink-0",
                    d.overdue ? "text-danger font-medium" : "text-n-500"
                  )}
                >
                  {d.overdue ? `${d.dayMonth} — overdue` : d.dayMonth}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {certificates.length > 0 && (
        <div className={CARD}>
          <p className={LABEL}>Certificates</p>
          <div className="flex flex-col gap-2.5">
            {certificates.map((c) => (
              // Streams a PDF from /api/certificate — plain <a>, not next/link.
              <a
                key={c.courseId}
                href={`/api/certificate?courseId=${c.courseId}`}
                className="group flex items-center gap-2"
              >
                <span className="inline-flex text-lms-accent shrink-0">
                  <Award className="w-4 h-4" />
                </span>
                <span className="flex-1 min-w-0 text-[13px] text-n-900 truncate group-hover:underline">
                  {c.title}
                </span>
                <span className="inline-flex text-n-400 shrink-0 group-hover:text-n-700">
                  <Download className="w-3.5 h-3.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
