"use client";

import { useMemo, useState } from "react";
import {
  Search,
  X,
  Plus,
  RotateCcw,
  SearchX,
  Clock,
  ThumbsUp,
  CheckCircle2,
  Droplets,
  AlertTriangle,
  DropletOff,
  CloudRain,
  MapPin,
  BadgeCheck,
} from "lucide-react";
import type { IssueType } from "@/types";
import { STATUS_META, formatKarachiTime } from "@/lib/statusConfig";
import { useApp } from "@/components/AppProvider";

type FilterOption = "all" | IssueType;

const FILTER_OPTIONS: { value: FilterOption; label: string }[] = [
  { value: "all", label: "All" },
  { value: "available", label: "Available" },
  { value: "shortage", label: "Shortage" },
  { value: "leakage", label: "Leakage" },
  { value: "waterlogging", label: "Waterlogging" },
];

const ISSUE_ICONS: Record<IssueType, typeof Droplets> = {
  available: Droplets,
  shortage: AlertTriangle,
  leakage: DropletOff,
  waterlogging: CloudRain,
};

export default function ReportsClient() {
  const {
    reports,
    confirmedReportIds,
    confirmReport,
    resetDemoData,
    openReportModal,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterOption>("all");

  const statusCounts = useMemo(() => {
    const counts: Record<FilterOption, number> = {
      all: reports.length,
      available: 0,
      shortage: 0,
      leakage: 0,
      waterlogging: 0,
    };

    for (const report of reports) {
      counts[report.type] += 1;
    }

    return counts;
  }, [reports]);

  const filteredReports = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return [...reports]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .filter((report) => {
        const matchesStatus =
          statusFilter === "all" || report.type === statusFilter;

        if (!matchesStatus) return false;
        if (!query) return true;

        return (
          report.areaName.toLowerCase().includes(query) ||
          report.note.toLowerCase().includes(query) ||
          (report.landmark?.toLowerCase().includes(query) ?? false)
        );
      });
  }, [reports, searchQuery, statusFilter]);

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Community Reports
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Chronological feed of water supply, leakage, and rain updates from Karachi residents.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="reports-reset-demo-btn"
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs sm:text-sm font-medium text-foreground-muted transition-colors hover:border-slate-300 hover:bg-surface-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>

          <button
            id="reports-new-report-btn"
            type="button"
            onClick={() => openReportModal()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs sm:text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
            <span>New Report</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <section
        aria-label="Filter and search reports"
        className="flex flex-col gap-3 sm:gap-4"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-muted"
              aria-hidden="true"
            />
            <input
              id="reports-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reports by area, note, or landmark..."
              aria-label="Search community reports"
              className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-10 text-sm text-foreground placeholder:text-foreground-muted/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            {searchQuery && (
              <button
                id="reports-clear-search-btn"
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-foreground-muted hover:bg-surface-muted hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <p className="text-xs font-medium text-foreground-muted tabular-nums shrink-0 sm:pl-2">
            Showing {filteredReports.length} of {reports.length} reports
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter reports by issue type"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {FILTER_OPTIONS.map(({ value, label }) => {
            const isActive = statusFilter === value;
            const count = statusCounts[value];

            const activeClasses =
              value === "all"
                ? "bg-primary text-primary-foreground border-primary shadow-xs"
                : STATUS_META[value].activePillClasses;

            return (
              <button
                key={value}
                id={`reports-filter-${value}`}
                type="button"
                aria-pressed={isActive}
                onClick={() => setStatusFilter(value)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs sm:text-sm font-medium transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                  isActive
                    ? activeClasses
                    : "bg-surface text-foreground-muted border-border hover:border-slate-300 hover:text-foreground"
                }`}
              >
                {value !== "all" && !isActive && (
                  <span
                    className={`h-2 w-2 rounded-full ${STATUS_META[value].dotClass}`}
                    aria-hidden="true"
                  />
                )}
                <span>{label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums leading-none ${
                    isActive
                      ? "bg-white/25 text-white"
                      : "bg-surface-muted text-foreground-muted"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Chronological Feed or Empty State */}
      {filteredReports.length > 0 ? (
        <section
          aria-label="Chronological water reports"
          className="space-y-3.5"
        >
          {filteredReports.map((report) => {
            const meta = STATUS_META[report.type];
            const IssueIcon = ISSUE_ICONS[report.type];
            const isConfirmed = confirmedReportIds.includes(report.id);

            return (
              <article
                key={report.id}
                id={`report-card-${report.id}`}
                className="rounded-2xl bg-surface border border-border p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-200 hover:shadow-md hover:border-slate-300/80"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <h2 className="text-base font-semibold tracking-tight text-foreground">
                      {report.areaName}
                    </h2>
                    {report.verified && (
                      <span
                        className="inline-flex items-center gap-1 rounded-full bg-primary-soft border border-primary/20 px-2 py-0.5 text-[11px] font-semibold text-primary"
                        title="Confirmed by multiple residents"
                      >
                        <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                        Verified
                      </span>
                    )}
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.badgeClasses}`}
                  >
                    <IssueIcon
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{meta.label}</span>
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
                  {report.note}
                </p>

                {report.landmark && (
                  <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-surface-muted/80 px-2.5 py-1 text-xs font-medium text-foreground-muted">
                    <MapPin
                      className="h-3.5 w-3.5 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{report.landmark}</span>
                  </p>
                )}

                <div className="mt-4 pt-3.5 border-t border-border/80 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs text-foreground-muted min-w-0">
                    <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <time dateTime={report.createdAt} className="truncate">
                      {formatKarachiTime(report.createdAt)}
                    </time>
                  </span>

                  <button
                    id={`confirm-report-${report.id}`}
                    type="button"
                    onClick={() => confirmReport(report.id)}
                    aria-pressed={isConfirmed}
                    disabled={isConfirmed}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                      isConfirmed
                        ? "bg-primary-soft border-primary/25 text-primary cursor-default"
                        : "bg-surface-muted/70 border-border text-foreground hover:bg-primary-soft hover:border-primary/25 hover:text-primary active:scale-[0.97] cursor-pointer"
                    }`}
                  >
                    {isConfirmed ? (
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <ThumbsUp
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{isConfirmed ? "Confirmed" : "Still Active"}</span>
                    <span
                      className={`ml-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums leading-none ${
                        isConfirmed
                          ? "bg-primary text-primary-foreground"
                          : "bg-white text-foreground border border-border/70"
                      }`}
                    >
                      {report.confirmations}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <section
          aria-live="polite"
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-foreground-muted">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-foreground">
            No matching reports found
          </h2>
          <p className="mt-1 max-w-sm text-sm text-foreground-muted">
            Try clearing your search or switching the issue filter, or submit a fresh report for your area.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              id="reports-reset-filters-btn"
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
            <button
              id="reports-empty-new-btn"
              type="button"
              onClick={() => openReportModal()}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New Report</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
