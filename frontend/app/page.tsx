"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  api,
  Application,
  ApplicationStatus,
  Stats,
  clearToken,
} from "@/lib/api";
import StatusBadge from "@/components/StatusBadge";

const STATUS_OPTIONS: ApplicationStatus[] = [
  "applied",
  "online_test",
  "interview",
  "offer",
  "rejected",
  "withdrawn",
];

export default function DashboardPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<Application[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [apps, statsData] = await Promise.all([
        api.listApplications({
          search: search || undefined,
          status: statusFilter || undefined,
        }),
        api.stats(),
      ]);
      setApplications(apps);
      setStats(statsData);
    } catch (err) {
      if (err instanceof Error && err.message.includes("validate")) {
        router.push("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, router]);

  useEffect(() => {
    const token = localStorage.getItem("jobtrail_token");
    if (!token) {
      router.push("/login");
      return;
    }
    setAuthChecked(true);
  }, [router]);

  useEffect(() => {
    if (authChecked) load();
  }, [authChecked, load]);

  async function handleStatusChange(id: number, status: ApplicationStatus) {
    await api.updateApplication(id, { status });
    load();
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this application?")) return;
    await api.deleteApplication(id);
    load();
  }

  function handleLogout() {
    clearToken();
    router.push("/login");
  }

  if (!authChecked) return null;

  return (
    <main className="min-h-screen px-4 py-8 md:px-10">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-ink">JobTrail</h1>
            <p className="text-sm text-neutral-500">
              Your job application tracker
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/applications/new"
              className="rounded-lg bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
            >
              + Add application
            </Link>
            <button
              onClick={handleLogout}
              className="text-sm text-neutral-500 hover:text-ink"
            >
              Log out
            </button>
          </div>
        </div>

        {stats && (
          <div className="grid grid-cols-2 gap-3 mb-8 sm:grid-cols-3 md:grid-cols-6">
            <StatCard label="Total" value={stats.total} />
            {STATUS_OPTIONS.map((s) => (
              <StatCard
                key={s}
                label={s.replace("_", " ")}
                value={stats.by_status[s] || 0}
              />
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3 mb-6 sm:flex-row">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by company or role..."
            className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-accent"
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="text-sm text-neutral-500">Loading...</p>
        ) : applications.length === 0 ? (
          <div className="rounded-lg border border-dashed border-neutral-300 py-16 text-center">
            <p className="text-neutral-500 text-sm">
              No applications yet. Add your first one to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-neutral-200">
            <table className="min-w-full divide-y divide-neutral-200">
              <thead className="bg-neutral-50">
                <tr>
                  <Th>Company</Th>
                  <Th>Role</Th>
                  <Th>Status</Th>
                  <Th>Applied</Th>
                  <Th>Location</Th>
                  <Th></Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 bg-white">
                {applications.map((app) => (
                  <tr key={app.id}>
                    <td className="px-4 py-3 text-sm font-medium text-ink">
                      {app.job_url ? (
                        <a
                          href={app.job_url}
                          target="_blank"
                          rel="noreferrer"
                          className="hover:text-accent"
                        >
                          {app.company}
                        </a>
                      ) : (
                        app.company
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-neutral-600">
                      {app.role}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={app.status}
                        onChange={(e) =>
                          handleStatusChange(
                            app.id,
                            e.target.value as ApplicationStatus
                          )
                        }
                        className="text-xs rounded-full border-0 bg-transparent focus:outline-none focus:ring-2 focus:ring-accent"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s.replace("_", " ")}
                          </option>
                        ))}
                      </select>
                      <div className="mt-1">
                        <StatusBadge status={app.status} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-neutral-500">
                      {new Date(app.applied_date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-sm text-neutral-500">
                      {app.location || "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(app.id)}
                        className="text-xs text-red-500 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-3">
      <p className="text-xs capitalize text-neutral-500">{label}</p>
      <p className="text-xl font-semibold text-ink">{value}</p>
    </div>
  );
}

function Th({ children }: { children?: React.ReactNode }) {
  return (
    <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wide text-neutral-500">
      {children}
    </th>
  );
}
