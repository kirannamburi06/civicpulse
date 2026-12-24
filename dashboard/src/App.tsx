import { useEffect, useMemo, useState } from "react";

import { getApiHealth } from "./api";
import type { ApiHealth, CivicIssue, IssueStatus } from "./types";

const demoIssues: CivicIssue[] = [
  {
    id: "CP-DEMO-001",
    title: "Large pothole near the bus stop",
    category: "Road damage",
    ward: "Ward 04",
    department: "Roads",
    priority: 92,
    age: "2h ago",
    supportCount: 18,
    status: "verified"
  },
  {
    id: "CP-DEMO-002",
    title: "Drainage water overflowing onto road",
    category: "Drainage",
    ward: "Ward 02",
    department: "Public health",
    priority: 86,
    age: "5h ago",
    supportCount: 9,
    status: "under_verification"
  },
  {
    id: "CP-DEMO-003",
    title: "Garbage accumulation at collection point",
    category: "Sanitation",
    ward: "Ward 07",
    department: "Sanitation",
    priority: 73,
    age: "1d ago",
    supportCount: 11,
    status: "assigned"
  },
  {
    id: "CP-DEMO-004",
    title: "Damaged streetlight near school",
    category: "Electrical",
    ward: "Ward 05",
    department: "Electrical",
    priority: 68,
    age: "2d ago",
    supportCount: 6,
    status: "in_progress"
  }
];

const statusLabel: Record<IssueStatus, string> = {
  submitted: "Submitted",
  under_verification: "Under verification",
  verified: "Verified",
  assigned: "Assigned",
  in_progress: "In progress",
  resolution_submitted: "Resolution submitted",
  resolved: "Resolved",
  escalated: "Escalated"
};

function MetricCard({
  label,
  value,
  hint
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{hint}</p>
    </section>
  );
}

function StatusPill({ status }: { status: IssueStatus }) {
  const colors: Record<IssueStatus, string> = {
    submitted: "bg-slate-100 text-slate-700",
    under_verification: "bg-amber-100 text-amber-800",
    verified: "bg-emerald-100 text-emerald-800",
    assigned: "bg-sky-100 text-sky-800",
    in_progress: "bg-indigo-100 text-indigo-800",
    resolution_submitted: "bg-violet-100 text-violet-800",
    resolved: "bg-green-100 text-green-800",
    escalated: "bg-rose-100 text-rose-800"
  };

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${colors[status]}`}>
      {statusLabel[status]}
    </span>
  );
}

export default function App() {
  const [health, setHealth] = useState<ApiHealth | null>(null);
  const [backendError, setBackendError] = useState(false);
  const [filter, setFilter] = useState<"all" | "critical" | "verification">("all");

  useEffect(() => {
    const controller = new AbortController();

    getApiHealth(controller.signal)
      .then((data) => {
        setHealth(data);
        setBackendError(false);
      })
      .catch(() => {
        setHealth(null);
        setBackendError(true);
      });

    return () => controller.abort();
  }, []);

  const visibleIssues = useMemo(() => {
    if (filter === "critical") return demoIssues.filter((issue) => issue.priority >= 80);
    if (filter === "verification") {
      return demoIssues.filter((issue) => issue.status === "under_verification");
    }
    return demoIssues;
  }, [filter]);

  return (
    <div className="min-h-screen bg-[#f4f7f6] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-lg font-black text-white">
              C
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight">CivicPulse</p>
              <p className="text-xs text-slate-500">Civic operations workspace</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`h-2.5 w-2.5 rounded-full ${health ? "bg-emerald-500" : "bg-amber-500"}`} />
            <span className="text-sm text-slate-600">
              {health ? "Backend connected" : backendError ? "Backend offline" : "Checking backend"}
            </span>
            <div className="ml-3 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">
              A
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-teal-700">OPERATIONS OVERVIEW</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight">Issue command center</h1>
            <p className="mt-2 text-sm text-slate-500">
              Triage, prioritize and track civic issues across wards.
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
            DEMO DATA · NO LIVE CITIZEN RECORDS
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard label="Open issues" value="24" hint="Across configured demo wards" />
          <MetricCard label="High priority" value="06" hint="Priority score 80 or higher" />
          <MetricCard label="Awaiting verification" value="08" hint="Evidence review required" />
          <MetricCard label="Resolved this month" value="17" hint="Demonstration metric" />
        </div>

        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="font-bold">Priority queue</h2>
              <p className="mt-1 text-xs text-slate-500">Highest priority issues first</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {([
                ["all", "All issues"],
                ["critical", "High priority"],
                ["verification", "Needs verification"]
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${filter === value ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Issue</th>
                  <th className="px-4 py-3 font-semibold">Ward</th>
                  <th className="px-4 py-3 font-semibold">Department</th>
                  <th className="px-4 py-3 font-semibold">Community</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleIssues.map((issue) => (
                  <tr key={issue.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">{issue.title}</p>
                      <p className="mt-1 text-xs text-slate-500">{issue.id} · {issue.category} · {issue.age}</p>
                    </td>
                    <td className="px-4 py-4 text-slate-600">{issue.ward}</td>
                    <td className="px-4 py-4 text-slate-600">{issue.department}</td>
                    <td className="px-4 py-4 text-slate-600">{issue.supportCount} supports</td>
                    <td className="px-4 py-4">
                      <span className={`font-bold ${issue.priority >= 80 ? "text-rose-700" : "text-slate-700"}`}>
                        {issue.priority}/100
                      </span>
                    </td>
                    <td className="px-5 py-4"><StatusPill status={issue.status} /></td>
                  </tr>
                ))}
                {visibleIssues.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-500">No issues match this filter.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <p className="mt-5 text-xs text-slate-400">
          Starter UI only. Assignment, live metrics, maps and work-order actions will be implemented in their Jira stories.
          {health ? ` API: ${health.app} (${health.environment})` : ""}
        </p>
      </main>
    </div>
  );
}