"use client";

import {
  MapPin,
  Clock,
  ThumbsUp,
  CheckCircle2,
  Droplets,
  AlertTriangle,
  DropletOff,
  CloudRain,
} from "lucide-react";
import type { AreaStatus, IssueType } from "@/types";
import { STATUS_META, formatKarachiTime } from "@/lib/statusConfig";

interface AreaCardProps {
  area: AreaStatus;
  confirmed: boolean;
  onConfirm: (areaId: string) => void;
}

const STATUS_ICONS: Record<IssueType, typeof Droplets> = {
  available: Droplets,
  shortage: AlertTriangle,
  leakage: DropletOff,
  waterlogging: CloudRain,
};

export default function AreaCard({ area, confirmed, onConfirm }: AreaCardProps) {
  const meta = STATUS_META[area.status];
  const StatusIcon = STATUS_ICONS[area.status];

  return (
    <article
      id={`area-card-${area.id}`}
      className="group flex flex-col justify-between rounded-2xl bg-surface border border-border p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-200 hover:shadow-md hover:border-slate-300/80"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-semibold tracking-tight text-foreground truncate">
              {area.name}
            </h2>
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-foreground-muted">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{area.zone} Zone</span>
            </p>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.badgeClasses}`}
          >
            <StatusIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{meta.label}</span>
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-foreground-muted">
          {area.activeNote}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-border/80 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs text-foreground-muted min-w-0">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <time dateTime={area.lastUpdated} className="truncate">
            {formatKarachiTime(area.lastUpdated)}
          </time>
        </span>

        <button
          id={`confirm-area-${area.id}`}
          type="button"
          onClick={() => onConfirm(area.id)}
          aria-pressed={confirmed}
          disabled={confirmed}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
            confirmed
              ? "bg-primary-soft border-primary/25 text-primary cursor-default"
              : "bg-surface-muted/70 border-border text-foreground hover:bg-primary-soft hover:border-primary/25 hover:text-primary active:scale-[0.97] cursor-pointer"
          }`}
        >
          {confirmed ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <ThumbsUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{confirmed ? "Confirmed" : "Still Active"}</span>
          <span
            className={`ml-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums leading-none ${
              confirmed
                ? "bg-primary text-primary-foreground"
                : "bg-white text-foreground border border-border/70"
            }`}
          >
            {area.confirmations}
          </span>
        </button>
      </div>
    </article>
  );
}
