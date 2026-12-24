"use client";

import { Cloud, HardDrive, Loader2 } from "lucide-react";
import { useApp } from "@/components/AppProvider";

interface SyncStatusBadgeProps {
  compact?: boolean;
}

export default function SyncStatusBadge({
  compact = false,
}: SyncStatusBadgeProps) {
  const { syncMode } = useApp();

  if (syncMode === "cloud") {
    return (
      <span
        id={compact ? "mobile-sync-status" : "desktop-sync-status"}
        title="Connected to Firebase Firestore for real-time updates"
        aria-label="Cloud Sync active"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-status-available-bg border border-status-available-border px-2.5 py-1 text-[11px] font-semibold text-status-available"
      >
        <span className="relative flex h-2 w-2" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-status-available-solid opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-status-available-solid" />
        </span>
        <Cloud className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>Cloud Sync</span>
      </span>
    );
  }

  if (syncMode === "connecting") {
    return (
      <span
        id={compact ? "mobile-sync-status" : "desktop-sync-status"}
        title="Connecting to Firebase Firestore..."
        aria-label="Connecting to Cloud Sync"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary-soft border border-primary/20 px-2.5 py-1 text-[11px] font-semibold text-primary"
      >
        <Loader2 className="h-3 w-3 shrink-0 animate-spin" aria-hidden="true" />
        <span>Syncing…</span>
      </span>
    );
  }

  return (
    <span
      id={compact ? "mobile-sync-status" : "desktop-sync-status"}
      title="Running with localStorage fallback. Add Firebase env vars in .env.local to enable Cloud Sync."
      aria-label="Local Demo mode"
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-surface-muted border border-border px-2.5 py-1 text-[11px] font-semibold text-foreground-muted"
    >
      <HardDrive className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>Local Demo</span>
    </span>
  );
}
