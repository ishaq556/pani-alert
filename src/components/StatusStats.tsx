import { MapPin, Droplets, AlertTriangle, CloudRain } from "lucide-react";
import type { AreaStatus } from "@/types";

interface StatusStatsProps {
  areas: AreaStatus[];
}

export default function StatusStats({ areas }: StatusStatsProps) {
  const totalAreas = areas.length;
  const availableCount = areas.filter((a) => a.status === "available").length;
  const shortageOrLeakageCount = areas.filter(
    (a) => a.status === "shortage" || a.status === "leakage"
  ).length;
  const waterloggingCount = areas.filter(
    (a) => a.status === "waterlogging"
  ).length;

  const stats = [
    {
      label: "Total Areas",
      value: totalAreas,
      detail: "Tracked across Karachi",
      icon: MapPin,
      iconWrapperClasses: "bg-primary-soft text-primary",
      valueClass: "text-foreground",
    },
    {
      label: "Water Available",
      value: availableCount,
      detail: "Normal supply reported",
      icon: Droplets,
      iconWrapperClasses:
        "bg-status-available-bg text-status-available",
      valueClass: "text-status-available",
    },
    {
      label: "Shortage / Leakage",
      value: shortageOrLeakageCount,
      detail: "Active supply disruptions",
      icon: AlertTriangle,
      iconWrapperClasses:
        "bg-status-shortage-bg text-status-shortage",
      valueClass: "text-status-shortage",
    },
    {
      label: "Waterlogging",
      value: waterloggingCount,
      detail: "Rainwater pooling alerts",
      icon: CloudRain,
      iconWrapperClasses:
        "bg-status-waterlogging-bg text-status-waterlogging",
      valueClass: "text-status-waterlogging",
    },
  ];

  return (
    <section
      aria-label="Karachi water status summary"
      className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
    >
      {stats.map(
        ({ label, value, detail, icon: Icon, iconWrapperClasses, valueClass }) => (
          <div
            key={label}
            className="rounded-2xl bg-surface border border-border p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-slate-300/80"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs sm:text-sm font-medium text-foreground-muted leading-snug">
                {label}
              </p>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${iconWrapperClasses}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p
              className={`mt-3 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums leading-none ${valueClass}`}
            >
              {value}
            </p>
            <p className="mt-1.5 text-[11px] sm:text-xs text-foreground-muted truncate">
              {detail}
            </p>
          </div>
        )
      )}
    </section>
  );
}
