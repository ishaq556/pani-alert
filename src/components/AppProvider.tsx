"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  collection,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  writeBatch,
  type DocumentData,
} from "firebase/firestore";
import { CheckCircle2, RotateCcw, AlertTriangle } from "lucide-react";
import type { AreaStatus, IssueType, WaterReport } from "@/types";
import { mockAreas, mockReports } from "@/data/mockData";
import { db, isFirebaseConfigured } from "@/lib/firebase";

const STORAGE_KEYS = {
  areas: "paani-alert:areas:v1",
  reports: "paani-alert:reports:v1",
  confirmedIds: "paani-alert:confirmed-ids:v1",
  confirmedReportIds: "paani-alert:confirmed-report-ids:v1",
} as const;

export type SyncMode = "connecting" | "cloud" | "local";

export interface SubmitReportInput {
  areaId: string;
  type: IssueType;
  note: string;
  landmark?: string;
}

interface ToastState {
  message: string;
  kind: "success" | "neutral" | "warning";
}

interface AppContextValue {
  areas: AreaStatus[];
  reports: WaterReport[];
  confirmedIds: string[];
  confirmedReportIds: string[];
  syncMode: SyncMode;
  isHydrated: boolean;
  isReportModalOpen: boolean;
  defaultReportAreaId: string;
  openReportModal: (areaId?: string) => void;
  closeReportModal: () => void;
  submitReport: (input: SubmitReportInput) => boolean;
  confirmArea: (areaId: string) => void;
  confirmReport: (reportId: string) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function isValidIssueType(value: unknown): value is IssueType {
  return (
    value === "available" ||
    value === "shortage" ||
    value === "leakage" ||
    value === "waterlogging"
  );
}

function isValidArea(item: unknown): item is AreaStatus {
  return (
    typeof item === "object" &&
    item !== null &&
    typeof (item as AreaStatus).id === "string" &&
    typeof (item as AreaStatus).name === "string" &&
    typeof (item as AreaStatus).zone === "string" &&
    isValidIssueType((item as AreaStatus).status) &&
    typeof (item as AreaStatus).lastUpdated === "string" &&
    typeof (item as AreaStatus).confirmations === "number" &&
    typeof (item as AreaStatus).activeNote === "string"
  );
}

function isValidReport(item: unknown): item is WaterReport {
  return (
    typeof item === "object" &&
    item !== null &&
    typeof (item as WaterReport).id === "string" &&
    typeof (item as WaterReport).areaId === "string" &&
    typeof (item as WaterReport).areaName === "string" &&
    isValidIssueType((item as WaterReport).type) &&
    typeof (item as WaterReport).note === "string" &&
    typeof (item as WaterReport).createdAt === "string" &&
    typeof (item as WaterReport).confirmations === "number" &&
    typeof (item as WaterReport).verified === "boolean"
  );
}

function isValidAreaArray(value: unknown): value is AreaStatus[] {
  return Array.isArray(value) && value.every(isValidArea);
}

function isValidReportArray(value: unknown): value is WaterReport[] {
  return Array.isArray(value) && value.every(isValidReport);
}

function isValidStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function parseAreaDoc(id: string, data: DocumentData): AreaStatus | null {
  const candidate: unknown = { ...data, id };
  return isValidArea(candidate) ? candidate : null;
}

function parseReportDoc(id: string, data: DocumentData): WaterReport | null {
  const candidate: unknown = {
    ...data,
    id,
    ...(typeof data.landmark === "string" && data.landmark.trim()
      ? { landmark: data.landmark.trim() }
      : {}),
  };
  return isValidReport(candidate) ? candidate : null;
}

function isNotFoundError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "not-found"
  );
}

function safeReadStorage<T>(
  key: string,
  validator: (value: unknown) => value is T,
  fallback: T
): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return validator(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [areas, setAreas] = useState<AreaStatus[]>(mockAreas);
  const [reports, setReports] = useState<WaterReport[]>(mockReports);
  const [confirmedIds, setConfirmedIds] = useState<string[]>([]);
  const [confirmedReportIds, setConfirmedReportIds] = useState<string[]>([]);
  const [syncMode, setSyncMode] = useState<SyncMode>(
    isFirebaseConfigured ? "connecting" : "local"
  );
  const [isHydrated, setIsHydrated] = useState(false);

  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [defaultReportAreaId, setDefaultReportAreaId] = useState("");
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, kind: ToastState["kind"]) => {
    setToast({ message, kind });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3400);
  }, []);

  // Hydrate local confirmation flags and subscribe to Firestore (with safe localStorage fallback).
  useEffect(() => {
    const storedAreas = safeReadStorage(
      STORAGE_KEYS.areas,
      isValidAreaArray,
      mockAreas
    );
    const storedReports = safeReadStorage(
      STORAGE_KEYS.reports,
      isValidReportArray,
      mockReports
    );
    const storedConfirmedIds = safeReadStorage(
      STORAGE_KEYS.confirmedIds,
      isValidStringArray,
      []
    );
    const storedConfirmedReportIds = safeReadStorage(
      STORAGE_KEYS.confirmedReportIds,
      isValidStringArray,
      []
    );

    const frame = window.requestAnimationFrame(() => {
      setConfirmedIds(storedConfirmedIds);
      setConfirmedReportIds(storedConfirmedReportIds);
      if (!isFirebaseConfigured || !db) {
        setAreas(storedAreas);
        setReports(storedReports);
        setSyncMode("local");
      }
      setIsHydrated(true);
    });

    if (!isFirebaseConfigured || !db) {
      return () => {
        window.cancelAnimationFrame(frame);
        if (toastTimerRef.current !== null) {
          window.clearTimeout(toastTimerRef.current);
        }
      };
    }

    const firestore = db;
    let active = true;

    const handleSnapshotError = (label: string, error: unknown) => {
      if (!active) return;
      console.warn(
        `[Paani Alert] Firestore ${label} listener failed; using localStorage fallback.`,
        error
      );
      setAreas(storedAreas);
      setReports(storedReports);
      setSyncMode("local");
    };

    const unsubscribeAreas = onSnapshot(
      collection(firestore, "areas"),
      (snapshot) => {
        if (!active) return;
        const parsedAreas: AreaStatus[] = [];
        snapshot.forEach((docSnap) => {
          const parsed = parseAreaDoc(docSnap.id, docSnap.data());
          if (parsed) parsedAreas.push(parsed);
        });

        setSyncMode("cloud");
        if (parsedAreas.length > 0) {
          parsedAreas.sort((a, b) => a.name.localeCompare(b.name));
          setAreas(parsedAreas);
        } else {
          setAreas(mockAreas);
        }
      },
      (error) => handleSnapshotError("areas", error)
    );

    const reportsQuery = query(
      collection(firestore, "reports"),
      orderBy("createdAt", "desc")
    );

    const unsubscribeReports = onSnapshot(
      reportsQuery,
      (snapshot) => {
        if (!active) return;
        const parsedReports: WaterReport[] = [];
        snapshot.forEach((docSnap) => {
          const parsed = parseReportDoc(docSnap.id, docSnap.data());
          if (parsed) parsedReports.push(parsed);
        });

        setSyncMode("cloud");
        if (parsedReports.length > 0) {
          setReports(parsedReports);
        } else {
          setReports(mockReports);
        }
      },
      (error) => handleSnapshotError("reports", error)
    );

    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
      unsubscribeAreas();
      unsubscribeReports();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Persist per-device confirmation flags once hydrated.
  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.confirmedIds,
        JSON.stringify(confirmedIds)
      );
      window.localStorage.setItem(
        STORAGE_KEYS.confirmedReportIds,
        JSON.stringify(confirmedReportIds)
      );
    } catch {
      // Ignore storage quota or private browsing errors gracefully.
    }
  }, [confirmedIds, confirmedReportIds, isHydrated]);

  // Persist areas and reports locally when running in Local Demo fallback mode.
  useEffect(() => {
    if (!isHydrated || syncMode !== "local") return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.areas, JSON.stringify(areas));
      window.localStorage.setItem(
        STORAGE_KEYS.reports,
        JSON.stringify(reports)
      );
    } catch {
      // Ignore storage quota or private browsing errors gracefully.
    }
  }, [areas, reports, syncMode, isHydrated]);

  const openReportModal = useCallback((areaId?: string) => {
    setDefaultReportAreaId(areaId ?? "");
    setIsReportModalOpen(true);
  }, []);

  const closeReportModal = useCallback(() => {
    setIsReportModalOpen(false);
    setDefaultReportAreaId("");
  }, []);

  const submitReport = useCallback(
    ({ areaId, type, note, landmark }: SubmitReportInput): boolean => {
      const trimmedNote = note.trim();
      const trimmedLandmark = landmark?.trim() ?? "";

      const targetArea = areas.find((area) => area.id === areaId);
      if (!targetArea || !trimmedNote) {
        return false;
      }

      const nowIso = new Date().toISOString();
      const reportId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? `rep-${crypto.randomUUID()}`
          : `rep-${Date.now()}`;

      const newReport: WaterReport = {
        id: reportId,
        areaId: targetArea.id,
        areaName: targetArea.name,
        type,
        note: trimmedNote,
        ...(trimmedLandmark ? { landmark: trimmedLandmark } : {}),
        createdAt: nowIso,
        confirmations: 1,
        verified: false,
      };

      const areaNote = trimmedLandmark
        ? `${trimmedNote} (${trimmedLandmark})`
        : trimmedNote;

      const isSameStatus = targetArea.status === type;
      const optimisticArea: AreaStatus = {
        ...targetArea,
        status: type,
        activeNote: areaNote,
        lastUpdated: nowIso,
        confirmations: isSameStatus ? targetArea.confirmations + 1 : 1,
      };

      // Optimistic local state update
      setReports((prev) => [newReport, ...prev]);
      setAreas((prev) =>
        prev.map((area) => (area.id === targetArea.id ? optimisticArea : area))
      );
      setConfirmedIds((prev) =>
        prev.includes(targetArea.id) ? prev : [...prev, targetArea.id]
      );
      setConfirmedReportIds((prev) =>
        prev.includes(reportId) ? prev : [...prev, reportId]
      );

      setIsReportModalOpen(false);
      setDefaultReportAreaId("");

      if (syncMode === "cloud" && db) {
        const batch = writeBatch(db);
        const reportRef = doc(db, "reports", reportId);
        const areaRef = doc(db, "areas", targetArea.id);

        batch.set(reportRef, newReport);
        batch.set(
          areaRef,
          {
            id: targetArea.id,
            name: targetArea.name,
            zone: targetArea.zone,
            status: type,
            activeNote: areaNote,
            lastUpdated: nowIso,
            confirmations: isSameStatus ? increment(1) : 1,
          },
          { merge: true }
        );

        batch
          .commit()
          .then(() => {
            showToast(`Synced report for ${targetArea.name}.`, "success");
          })
          .catch((error) => {
            console.warn("[Paani Alert] Failed to write report to Firestore.", error);
            showToast(
              `Saved locally for ${targetArea.name} (cloud sync unavailable).`,
              "warning"
            );
          });
      } else {
        showToast(`Report submitted for ${targetArea.name}.`, "success");
      }

      return true;
    },
    [areas, syncMode, showToast]
  );

  const confirmArea = useCallback(
    (areaId: string) => {
      if (confirmedIds.includes(areaId)) return;

      const targetArea = areas.find((area) => area.id === areaId);
      if (!targetArea) return;

      const nextConfirmations = targetArea.confirmations + 1;

      setConfirmedIds((prev) => [...prev, areaId]);
      setAreas((prev) =>
        prev.map((area) =>
          area.id === areaId
            ? { ...area, confirmations: nextConfirmations }
            : area
        )
      );

      if (syncMode === "cloud" && db) {
        const firestore = db;
        const areaRef = doc(firestore, "areas", areaId);

        updateDoc(areaRef, { confirmations: increment(1) })
          .then(() => {
            showToast(`Confirmed ${targetArea.name} status.`, "success");
          })
          .catch(async (error) => {
            if (isNotFoundError(error)) {
              try {
                await setDoc(areaRef, {
                  ...targetArea,
                  confirmations: nextConfirmations,
                });
                showToast(`Confirmed ${targetArea.name} status.`, "success");
                return;
              } catch (seedError) {
                console.warn("[Paani Alert] Failed to seed area doc.", seedError);
              }
            } else {
              console.warn("[Paani Alert] Failed to confirm area in Firestore.", error);
            }
            showToast(`Saved locally for ${targetArea.name}.`, "warning");
          });
      } else {
        showToast(`Confirmed ${targetArea.name} status.`, "success");
      }
    },
    [areas, confirmedIds, syncMode, showToast]
  );

  const confirmReport = useCallback(
    (reportId: string) => {
      if (confirmedReportIds.includes(reportId)) return;

      const targetReport = reports.find((report) => report.id === reportId);
      if (!targetReport) return;

      const nextConfirmations = targetReport.confirmations + 1;
      const shouldVerify = targetReport.verified || nextConfirmations >= 15;

      setConfirmedReportIds((prev) => [...prev, reportId]);
      setReports((prev) =>
        prev.map((report) =>
          report.id === reportId
            ? {
                ...report,
                confirmations: nextConfirmations,
                verified: shouldVerify,
              }
            : report
        )
      );

      if (syncMode === "cloud" && db) {
        const firestore = db;
        const reportRef = doc(firestore, "reports", reportId);

        updateDoc(reportRef, {
          confirmations: increment(1),
          ...(shouldVerify ? { verified: true } : {}),
        })
          .then(() => {
            showToast(`Confirmed report for ${targetReport.areaName}.`, "success");
          })
          .catch(async (error) => {
            if (isNotFoundError(error)) {
              try {
                await setDoc(reportRef, {
                  ...targetReport,
                  confirmations: nextConfirmations,
                  verified: shouldVerify,
                });
                showToast(
                  `Confirmed report for ${targetReport.areaName}.`,
                  "success"
                );
                return;
              } catch (seedError) {
                console.warn("[Paani Alert] Failed to seed report doc.", seedError);
              }
            } else {
              console.warn(
                "[Paani Alert] Failed to confirm report in Firestore.",
                error
              );
            }
            showToast(
              `Saved locally for ${targetReport.areaName}.`,
              "warning"
            );
          });
      } else {
        showToast(`Confirmed report for ${targetReport.areaName}.`, "success");
      }
    },
    [reports, confirmedReportIds, syncMode, showToast]
  );

  const resetDemoData = useCallback(() => {
    setAreas(mockAreas);
    setReports(mockReports);
    setConfirmedIds([]);
    setConfirmedReportIds([]);

    try {
      window.localStorage.removeItem(STORAGE_KEYS.areas);
      window.localStorage.removeItem(STORAGE_KEYS.reports);
      window.localStorage.removeItem(STORAGE_KEYS.confirmedIds);
      window.localStorage.removeItem(STORAGE_KEYS.confirmedReportIds);
    } catch {
      // Ignore storage errors gracefully.
    }

    if (syncMode === "cloud" && db) {
      const batch = writeBatch(db);
      for (const area of mockAreas) {
        batch.set(doc(db, "areas", area.id), area);
      }
      for (const report of mockReports) {
        batch.set(doc(db, "reports", report.id), report);
      }

      batch
        .commit()
        .then(() => {
          showToast("Demo data seeded to Firestore.", "neutral");
        })
        .catch((error) => {
          console.warn("[Paani Alert] Failed to seed demo data.", error);
          showToast("Reset locally (cloud sync write failed).", "warning");
        });
    } else {
      showToast("Demo data restored to defaults.", "neutral");
    }
  }, [syncMode, showToast]);

  return (
    <AppContext.Provider
      value={{
        areas,
        reports,
        confirmedIds,
        confirmedReportIds,
        syncMode,
        isHydrated,
        isReportModalOpen,
        defaultReportAreaId,
        openReportModal,
        closeReportModal,
        submitReport,
        confirmArea,
        confirmReport,
        resetDemoData,
      }}
    >
      {children}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 md:bottom-6 md:left-auto md:right-6 md:translate-x-0 z-50 w-[calc(100%-2rem)] max-w-sm"
        >
          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-foreground px-4 py-3 text-sm font-medium text-white shadow-lg">
            {toast.kind === "success" ? (
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
            ) : toast.kind === "warning" ? (
              <AlertTriangle
                className="h-4 w-4 shrink-0 text-amber-400"
                aria-hidden="true"
              />
            ) : (
              <RotateCcw
                className="h-4 w-4 shrink-0 text-slate-300"
                aria-hidden="true"
              />
            )}
            <span className="truncate">{toast.message}</span>
          </div>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within an AppProvider.");
  }
  return ctx;
}
