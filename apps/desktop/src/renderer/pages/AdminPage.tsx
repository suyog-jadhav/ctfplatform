import { useEffect, useState } from 'react';

interface AdminStats {
  totalLabs: number;
  totalUsers: number;
  totalSolves: number;
}

interface AuditLog {
  id: number;
  actor_id: string;
  action: string;
  target_type: string;
  target_id: string;
  created_at: string;
}

export function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [error, setError] = useState<string | null>(null);

  const apiBase = 'http://localhost:3001/api/v1';

  useEffect(() => {
    void fetch(`${apiBase}/admin/stats`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return (await r.json()) as AdminStats;
      })
      .then(setStats)
      .catch((e: unknown) => setError(`Admin API unavailable (${String(e)})`));

    void fetch(`${apiBase}/admin/audit-logs`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data: AuditLog[]) => setLogs(data))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Admin Dashboard</h1>
        {error && <p className="mt-1 text-xs text-amber-400">{error}</p>}
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <div className="text-xs text-zinc-400">Total Labs</div>
          <div className="mt-1 text-2xl font-semibold">{stats?.totalLabs ?? '-'}</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <div className="text-xs text-zinc-400">Total Users</div>
          <div className="mt-1 text-2xl font-semibold">{stats?.totalUsers ?? '-'}</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <div className="text-xs text-zinc-400">Total Solves</div>
          <div className="mt-1 text-2xl font-semibold">{stats?.totalSolves ?? '-'}</div>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
        <h2 className="text-sm font-semibold text-zinc-200">Recent Audit Logs</h2>
        <div className="mt-3 space-y-2">
          {logs.map((log) => (
            <div key={log.id} className="flex justify-between rounded bg-zinc-950 px-3 py-2 text-xs">
              <span>
                <strong className="text-indigo-300">{log.action}</strong> on {log.target_type}:{log.target_id} by {log.actor_id}
              </span>
              <span className="text-zinc-500">{new Date(log.created_at).toLocaleString()}</span>
            </div>
          ))}
          {logs.length === 0 && <p className="text-xs text-zinc-500">No audit logs recorded yet.</p>}
        </div>
      </div>
    </div>
  );
}

