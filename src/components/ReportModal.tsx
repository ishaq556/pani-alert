"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  X,
  Droplets,
  AlertTriangle,
  DropletOff,
  CloudRain,
  MapPin,
  Send,
  AlertCircle,
} from "lucide-react";
import type { AreaStatus, IssueType } from "@/types";
import { STATUS_META } from "@/lib/statusConfig";
import { useApp } from "@/components/AppProvider";

const ISSUE_OPTIONS: { value: IssueType; Icon: typeof Droplets }[] = [
  { value: "available", Icon: Droplets },
  { value: "shortage", Icon: AlertTriangle },
  { value: "leakage", Icon: DropletOff },
  { value: "waterlogging", Icon: CloudRain },
];

const MAX_NOTE_LENGTH = 240;

interface ReportModalFormProps {
  areas: AreaStatus[];
  initialAreaId: string;
  onClose: () => void;
  onSubmit: (input: {
    areaId: string;
    type: IssueType;
    note: string;
    landmark?: string;
  }) => boolean;
}

function ReportModalForm({
  areas,
  initialAreaId,
  onClose,
  onSubmit,
}: ReportModalFormProps) {
  const validInitialArea =
    areas.find((a) => a.id === initialAreaId)?.id ?? areas[0]?.id ?? "";

  const [areaId, setAreaId] = useState(validInitialArea);
  const [issueType, setIssueType] = useState<IssueType>("shortage");
  const [note, setNote] = useState("");
  const [landmark, setLandmark] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!areaId) {
      setError("Please select a Karachi area.");
      return;
    }

    if (!note.trim()) {
      setError("Please add a short note describing the current situation.");
      return;
    }

    const ok = onSubmit({
      areaId,
      type: issueType,
      note,
      landmark,
    });

    if (!ok) {
      setError("Could not submit report. Please check the fields and try again.");
    }
  };

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-end md:items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-0 md:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
        className="animate-sheet-in w-full md:max-w-lg rounded-t-3xl md:rounded-2xl bg-surface border border-border shadow-2xl max-h-[92vh] overflow-y-auto pb-[env(safe-area-inset-bottom)]"
      >
        {/* Mobile drag handle indicator */}
        <div className="flex justify-center pt-3 md:hidden" aria-hidden="true">
          <span className="h-1.5 w-10 rounded-full bg-slate-200" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-4 md:px-6 md:pt-5 border-b border-border/80">
          <div>
            <h2
              id="report-modal-title"
              className="text-lg font-bold tracking-tight text-foreground"
            >
              Report Water / Rain Update
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-foreground-muted">
              Help nearby Karachi residents stay informed in real time.
            </p>
          </div>
          <button
            id="report-modal-close-btn"
            type="button"
            onClick={onClose}
            aria-label="Close report modal"
            className="rounded-xl p-1.5 text-foreground-muted transition-colors hover:bg-surface-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="p-5 md:p-6 space-y-5">
          {/* Area dropdown */}
          <div>
            <label
              htmlFor="report-area-select"
              className="block text-xs font-semibold uppercase tracking-wide text-foreground-muted mb-2"
            >
              Area
            </label>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground-muted"
                aria-hidden="true"
              />
              <select
                id="report-area-select"
                value={areaId}
                onChange={(e) => {
                  setAreaId(e.target.value);
                  if (error) setError("");
                }}
                className="w-full appearance-none rounded-xl border border-border bg-surface py-2.5 pl-10 pr-4 text-sm font-medium text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {areas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name} ({area.zone} Zone)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Issue Type pills */}
          <fieldset>
            <legend className="block text-xs font-semibold uppercase tracking-wide text-foreground-muted mb-2">
              Issue Type
            </legend>
            <div className="grid grid-cols-2 gap-2.5">
              {ISSUE_OPTIONS.map(({ value, Icon }) => {
                const meta = STATUS_META[value];
                const isSelected = issueType === value;

                return (
                  <button
                    key={value}
                    id={`report-type-${value}`}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setIssueType(value)}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                      isSelected
                        ? meta.activePillClasses
                        : "bg-surface border-border text-foreground-muted hover:border-slate-300 hover:text-foreground hover:bg-surface-muted/60"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Note textarea */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="report-note-input"
                className="block text-xs font-semibold uppercase tracking-wide text-foreground-muted"
              >
                Short Note <span className="text-status-leakage">*</span>
              </label>
              <span className="text-[11px] font-medium text-foreground-muted tabular-nums">
                {note.length}/{MAX_NOTE_LENGTH}
              </span>
            </div>
            <textarea
              id="report-note-input"
              rows={3}
              maxLength={MAX_NOTE_LENGTH}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. Water pressure is strong in Block 6, or standing rainwater near main roundabout..."
              className="w-full resize-none rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-muted/75 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Optional Reporter / Landmark */}
          <div>
            <label
              htmlFor="report-landmark-input"
              className="block text-xs font-semibold uppercase tracking-wide text-foreground-muted mb-2"
            >
              Reporter or Landmark{" "}
              <span className="font-normal normal-case tracking-normal text-foreground-muted/80">
                (Optional)
              </span>
            </label>
            <input
              id="report-landmark-input"
              type="text"
              maxLength={80}
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="e.g. Near Teen Talwar, or Block 4 resident"
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-muted/75 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Validation Error */}
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-status-leakage-border bg-status-leakage-bg px-3.5 py-2.5 text-xs sm:text-sm font-medium text-status-leakage"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              id="report-modal-cancel-btn"
              type="button"
              onClick={onClose}
              className="rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground-muted transition-colors hover:bg-surface-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="report-modal-submit-btn"
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Submit Report</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ReportModal() {
  const {
    areas,
    isReportModalOpen,
    defaultReportAreaId,
    closeReportModal,
    submitReport,
  } = useApp();

  if (!isReportModalOpen) return null;

  return (
    <ReportModalForm
      key={defaultReportAreaId || "default"}
      areas={areas}
      initialAreaId={defaultReportAreaId}
      onClose={closeReportModal}
      onSubmit={submitReport}
    />
  );
}
