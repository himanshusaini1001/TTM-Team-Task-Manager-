import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";

async function fetchStats() {
  const { data } = await api.get("/dashboard/stats");
  return data as { stats: { total: number; completed: number; pending: number; overdue: number } };
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-700/70 bg-slate-900/70 p-5">
      <div className="text-sm text-slate-400">{label}</div>
      <div className="mt-2 text-3xl font-semibold">{value}</div>
    </div>
  );
}

export function DashboardPage() {
  const q = useQuery({ queryKey: ["dashboardStats"], queryFn: fetchStats });

  if (q.isLoading) return <div className="text-slate-300">Loading dashboard…</div>;
  if (q.isError)
    return (
      <div className="rounded-lg border border-rose-900/60 bg-rose-950/40 px-3 py-2 text-sm text-rose-200">
        {(q.error as any)?.response?.data?.message || "Failed to load dashboard"}
      </div>
    );

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">Your task overview.</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total tasks" value={q.data!.stats.total} />
        <StatCard label="Completed" value={q.data!.stats.completed} />
        <StatCard label="Pending / In progress" value={q.data!.stats.pending} />
        <StatCard label="Overdue" value={q.data!.stats.overdue} />
      </div>
    </div>
  );
}

