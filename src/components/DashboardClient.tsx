"use client";

import { useMemo, useState } from "react";
import {
  Search,
  X,
  CloudRain,
  AlertTriangle,
  CheckCircle2,
  SearchX,
  RotateCcw,
} from "lucide-react";
import type { IssueType } from "@/types";
import { STATUS_META } from "@/lib/statusConfig";
import { useApp } from "@/components/AppProvider";
import StatusStats from "@/components/StatusStats";
import AreaCard from "@/components/AreaCard";

type FilterOption = "all" | IssueType;

const FILTER_OPTIONS: { value: FilterOption; label: string }[] = [
  { value: "all", label: "All" },
  { value: "available", label: "Available" },
  { value: "shortage", label: "Shortage" },
  { value: "leakage", label: "Leakage" },
  { value: "waterlogging", label: "Waterlogging" },
];

function formatAreaNames(names: string[]): string {
  if (names.length === 0) return "";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

export default function DashboardClient() {
  const { areas, confirmedIds, confirmArea, resetDemoData } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterOption>("all");

  const statusCounts = useMemo(() => {
    const counts: Record<FilterOption, number> = {
      all: areas.length,
      available: 0,
      shortage: 0,
      leakage: 0,
      waterlogging: 0,
    };

    for (const area of areas) {
      counts[area.status] += 1;
    }

    return counts;
  }, [areas]);

  const advisory = useMemo(() => {
    const waterloggingNames = areas
      .filter((a) => a.status === "waterlogging")
      .map((a) => a.name);
    const shortageNames = areas
      .filter((a) => a.status === "shortage")
      .map((a) => a.name);
    const leakageNames = areas
      .filter((a) => a.status === "leakage")
      .map((a) => a.name);

    const details: string[] = [];

    if (waterloggingNames.length > 0) {
      details.push(
        `Standing rainwater reported in ${formatAreaNames(waterloggingNames)}.`
      );
    }
    if (shortageNames.length > 0) {
      details.push(
        `Supply shortage active in ${formatAreaNames(shortageNames)}.`
      );
    }
    if (leakageNames.length > 0) {
      details.push(
        `Pipeline leakage flagged in ${formatAreaNames(leakageNames)}.`
      );
    }

    if (waterloggingNames.length > 0) {
      return {
        title: "Rain & Waterlogging Advisory",
        message: `${details.join(" ")} Plan travel around low-lying underpasses and confirm local road conditions.`,
        wrapperClasses:
          "bg-status-waterlogging-bg border-status-waterlogging-border text-status-waterlogging",
        iconWrapperClasses: "bg-status-waterlogging-solid text-white",
        Icon: CloudRain,
      };
    }

    if (shortageNames.length > 0 || leakageNames.length > 0) {
      return {
        title: "Karachi Supply Advisory",
        message: `${details.join(" ")} Consider arranging backup storage or tanker bookings early.`,
        wrapperClasses:
          "bg-status-shortage-bg border-status-shortage-border text-status-shortage",
        iconWrapperClasses: "bg-status-shortage-solid text-white",
        Icon: AlertTriangle,
      };
    }

    return {
      title: "All Tracked Areas Normal",
      message:
        "No active shortages, leakages, or waterlogging alerts reported across Karachi right now.",
      wrapperClasses:
        "bg-status-available-bg border-status-available-border text-status-available",
      iconWrapperClasses: "bg-status-available-solid text-white",
      Icon: CheckCircle2,
    };
  }, [areas]);

  const filteredAreas = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return areas.filter((area) => {
      const matchesStatus =
        statusFilter === "all" || area.status === statusFilter;

      if (!matchesStatus) return false;
      if (!query) return true;

      return (
        area.name.toLowerCase().includes(query) ||
        area.zone.toLowerCase().includes(query) ||
        area.activeNote.toLowerCase().includes(query)
      );
    });
  }, [areas, searchQuery, statusFilter]);

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
  };

  const AdvisoryIcon = advisory.Icon;

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Karachi Water &amp; Rain Status
          </h1>
          <p className="mt-1 text-sm text-foreground-muted">
            Live neighborhood updates confirmed by residents across the city.
          </p>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3">
          <p className="text-xs font-medium text-foreground-muted tabular-nums">
            Showing {filteredAreas.length} of {areas.length} areas
          </p>
          <button
            id="reset-demo-data-btn"
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground-muted transition-colors hover:border-slate-300 hover:bg-surface-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      {/* Smart Advisory Banner */}
      <section
        aria-label="Smart advisory"
        className={`rounded-2xl border p-4 sm:p-5 flex items-start gap-3.5 ${advisory.wrapperClasses}`}
      >
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${advisory.iconWrapperClasses}`}
        >
          <AdvisoryIcon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight">
            {advisory.title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm leading-relaxed opacity-90">
            {advisory.message}
          </p>
        </div>
      </section>

      {/* Summary Stats */}
      <StatusStats areas={areas} />

      {/* Search & Filter Controls */}
      <section
        aria-label="Filter and search areas"
        className="flex flex-col gap-3 sm:gap-4"
      >
        <div className="relative w-full">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-muted"
            aria-hidden="true"
          />
          <input
            id="area-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by area, zone, or note (e.g. Clifton, East, tanker)..."
            aria-label="Search Karachi areas"
            className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-10 text-sm text-foreground placeholder:text-foreground-muted/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {searchQuery && (
            <button
              id="clear-search-btn"
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-foreground-muted hover:bg-surface-muted hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter areas by status"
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
                id={`filter-pill-${value}`}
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

      {/* Area Cards Grid or Empty State */}
      {filteredAreas.length > 0 ? (
        <section
          aria-label="Area status cards"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filteredAreas.map((area) => (
            <AreaCard
              key={area.id}
              area={area}
              confirmed={confirmedIds.includes(area.id)}
              onConfirm={confirmArea}
            />
          ))}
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
            No matching areas found
          </h2>
          <p className="mt-1 max-w-sm text-sm text-foreground-muted">
            Try adjusting your search keywords or switching the status filter to see more Karachi updates.
          </p>
          <button
            id="reset-filters-btn"
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover active:scale-[0.98] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        </section>
      )}
    </div>
  );
}
