import type { IssueType } from "@/types";

export interface StatusMeta {
  label: string;
  shortLabel: string;
  badgeClasses: string;
  dotClass: string;
  activePillClasses: string;
}

export const STATUS_META: Record<IssueType, StatusMeta> = {
  available: {
    label: "Available",
    shortLabel: "Available",
    badgeClasses:
      "bg-status-available-bg text-status-available border-status-available-border",
    dotClass: "bg-status-available-solid",
    activePillClasses:
      "bg-status-available-solid text-white border-status-available-solid shadow-xs",
  },
  shortage: {
    label: "Shortage",
    shortLabel: "Shortage",
    badgeClasses:
      "bg-status-shortage-bg text-status-shortage border-status-shortage-border",
    dotClass: "bg-status-shortage-solid",
    activePillClasses:
      "bg-status-shortage-solid text-white border-status-shortage-solid shadow-xs",
  },
  leakage: {
    label: "Leakage",
    shortLabel: "Leakage",
    badgeClasses:
      "bg-status-leakage-bg text-status-leakage border-status-leakage-border",
    dotClass: "bg-status-leakage-solid",
    activePillClasses:
      "bg-status-leakage-solid text-white border-status-leakage-solid shadow-xs",
  },
  waterlogging: {
    label: "Waterlogging",
    shortLabel: "Waterlogging",
    badgeClasses:
      "bg-status-waterlogging-bg text-status-waterlogging border-status-waterlogging-border",
    dotClass: "bg-status-waterlogging-solid",
    activePillClasses:
      "bg-status-waterlogging-solid text-white border-status-waterlogging-solid shadow-xs",
  },
};

const pktFormatter = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Karachi",
});

export function formatKarachiTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) {
    return isoTimestamp;
  }
  return `${pktFormatter.format(date)} PKT`;
}
