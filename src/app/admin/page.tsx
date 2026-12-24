"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

type ReportStatus = "pending" | "in_progress" | "resolved";

interface AdminReport {
  id: string;
  area?: string;
  category?: string;
  note?: string;
  landmark?: string;
  status?: ReportStatus;
  verified?: boolean;
  confirmations?: number;
}

export default function AdminPage() {
  const router = useRouter();
  const { user, role, loading, logout } = useAuth();
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | ReportStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (loading || !user || role !== "admin" || !db) return;
    const firestoreDb = db;

    const q = query(collection(firestoreDb, "reports"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows: AdminReport[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AdminReport, "id">),
        }));
        setReports(rows);
      },
      () => {
        onSnapshot(collection(firestoreDb, "reports"), (snap) => {
          setReports(
            snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<AdminReport, "id">),
            }))
          );
        });
      }
    );

    return () => unsub();
  }, [loading, user, role]);

  const counts = useMemo(() => {
    let pending = 0;
    let inProgress = 0;
    let resolved = 0;
    for (const r of reports) {
      const s = r.status || "pending";
      if (s === "resolved") resolved++;
      else if (s === "in_progress") inProgress++;
      else pending++;
    }
    return { total: reports.length, pending, inProgress, resolved };
  }, [reports]);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return reports;
    return reports.filter((r) => (r.status || "pending") === statusFilter);
  }, [reports, statusFilter]);

  const updateStatus = async (id: string, status: ReportStatus) => {
    if (!db) return;
    setBusyId(id);
    try {
      await updateDoc(doc(db, "reports", id), { status });
    } finally {
      setBusyId(null);
    }
  };

  const toggleVerified = async (report: AdminReport) => {
    if (!db) return;
    setBusyId(report.id);
    try {
      await updateDoc(doc(db, "reports", report.id), {
        verified: !report.verified,
      });
    } finally {
      setBusyId(null);
    }
  };

  const removeReport = async (id: string) => {
    if (!db) return;
    setBusyId(id);
    try {
      await deleteDoc(doc(db, "reports", id));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-sm text-slate-600">
        Verifying admin session...
      </div>
    );
  }

  if (!user) return null;

  if (role !== "admin") {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center">
        <h1 className="text-xl font-bold text-slate-900">Admin Access Required</h1>
        <p className="mt-2 text-sm text-slate-700">
          Your account ({user.email}) has the <strong>{role || "citizen"}</strong> role.
          Only admins can moderate reports here.
        </p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <Link
            href="/reports"
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Go to Citizen Reports
          </Link>
          <button
            onClick={() => logout()}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Control Panel</h1>
          <p className="text-sm text-slate-600">
            Signed in as {user.email} — verify, update status, or remove reports.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/reports"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Citizen Feed
          </Link>
          <button
            onClick={() => logout()}
            className="rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Total Reports</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{counts.total}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Pending</div>
          <div className="mt-1 text-2xl font-bold text-amber-600">{counts.pending}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">In Progress</div>
          <div className="mt-1 text-2xl font-bold text-blue-600">{counts.inProgress}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Resolved</div>
          <div className="mt-1 text-2xl font-bold text-emerald-600">{counts.resolved}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", "All"],
            ["pending", "Pending"],
            ["in_progress", "In Progress"],
            ["resolved", "Resolved"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setStatusFilter(key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              statusFilter === key
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Area</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Details</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((r) => {
              const currentStatus = r.status || "pending";
              const isBusy = busyId === r.id;
              return (
                <tr key={r.id} className="align-top">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    <div>{r.area || "Unknown Area"}</div>
                    {r.landmark && (
                      <div className="text-xs text-slate-500">{r.landmark}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{r.category || "General"}</td>
                  <td className="px-4 py-3 text-slate-600 max-w-xs">
                    {r.note || "—"}
                    <div className="mt-1 text-xs text-slate-400">
                      Confirms: {r.confirmations ?? 0}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      disabled={isBusy}
                      value={currentStatus}
                      onChange={(e) =>
                        updateStatus(r.id, e.target.value as ReportStatus)
                      }
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        disabled={isBusy}
                        onClick={() => toggleVerified(r)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                          r.verified
                            ? "bg-emerald-100 text-emerald-800"
                            : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {r.verified ? "Verified" : "Verify"}
                      </button>
                      <button
                        disabled={isBusy}
                        onClick={() => removeReport(r.id)}
                        className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No reports found for this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
