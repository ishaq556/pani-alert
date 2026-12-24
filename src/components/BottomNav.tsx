"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FileText, PhoneCall, Plus } from "lucide-react";
import { useApp } from "@/components/AppProvider";

export default function BottomNav() {
  const pathname = usePathname();
  const { openReportModal } = useApp();

  const isDashboard = pathname === "/";
  const isReports = pathname.startsWith("/reports");
  const isHelplines = pathname.startsWith("/helplines");

  const handleReportClick = () => {
    openReportModal();
  };

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-border shadow-[0_-2px_12px_rgba(15,23,42,0.04)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-4 items-end h-16 px-2">
        <Link
          href="/"
          aria-current={isDashboard ? "page" : undefined}
          className={`flex flex-col items-center justify-center gap-1 h-full text-[11px] font-medium transition-colors ${
            isDashboard
              ? "text-primary"
              : "text-foreground-muted hover:text-foreground"
          }`}
        >
          <LayoutDashboard
            className="h-5 w-5"
            strokeWidth={isDashboard ? 2.25 : 1.75}
            aria-hidden="true"
          />
          <span>Dashboard</span>
        </Link>

        <Link
          href="/reports"
          aria-current={isReports ? "page" : undefined}
          className={`flex flex-col items-center justify-center gap-1 h-full text-[11px] font-medium transition-colors ${
            isReports
              ? "text-primary"
              : "text-foreground-muted hover:text-foreground"
          }`}
        >
          <FileText
            className="h-5 w-5"
            strokeWidth={isReports ? 2.25 : 1.75}
            aria-hidden="true"
          />
          <span>Reports</span>
        </Link>

        <div className="flex flex-col items-center justify-end pb-2 h-full">
          <button
            id="bottom-nav-report-btn"
            type="button"
            onClick={handleReportClick}
            aria-label="Report issue"
            className="flex flex-col items-center gap-1 -mt-5 group focus:outline-none cursor-pointer"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md shadow-primary/25 ring-4 ring-white transition-transform group-hover:bg-primary-hover group-active:scale-95 group-focus-visible:ring-primary/40">
              <Plus className="h-6 w-6" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span className="text-[11px] font-semibold text-primary leading-none">
              Report
            </span>
          </button>
        </div>

        <Link
          href="/helplines"
          aria-current={isHelplines ? "page" : undefined}
          className={`flex flex-col items-center justify-center gap-1 h-full text-[11px] font-medium transition-colors ${
            isHelplines
              ? "text-primary"
              : "text-foreground-muted hover:text-foreground"
          }`}
        >
          <PhoneCall
            className="h-5 w-5"
            strokeWidth={isHelplines ? 2.25 : 1.75}
            aria-hidden="true"
          />
          <span>Helplines</span>
        </Link>
      </div>
    </nav>
  );
}
