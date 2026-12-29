import { useCallback, useEffect, useState } from 'react';
import type { ContainerStats } from '@lab-platform/shared-types';

interface ContainerInspectorProps {
  labId: string;
}

export function ContainerInspector({ labId }: ContainerInspectorProps) {
  const [stats, setStats] = useState<ContainerStats[]>([]);
  const [selectedContainer, setSelectedContainer] = useState<string | null>(null);
  const [logs, setLogs] = useState<string>('');

  const refreshStats = useCallback(async () => {
    const res = await window.desktopAPI.getContainerStats(labId);
    if (res.ok && res.data) {
      setStats(res.data);
      if (!selectedContainer && res.data.length > 0) {
        setSelectedContainer(res.data[0].name);
      }
    }
  }, [labId, selectedContainer]);

  const loadLogs = useCallback(async (name: string) => {
    setSelectedContainer(name);
    const res = await window.desktopAPI.getContainerLogs(name);
    if (res.ok && res.data !== undefined) {
      setLogs(res.data);
    }
  }, []);

  useEffect(() => {
    void refreshStats();
  }, [refreshStats]);

  useEffect(() => {
    if (selectedContainer) {
      void loadLogs(selectedContainer);
    }
  }, [selectedContainer, loadLogs]);

  return (
    <div className="flex h-full flex-col gap-3 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-zinc-300">Container Metrics ({stats.length} running)</span>
        <button
          onClick={() => void refreshStats()}
          className="rounded bg-zinc-800 px-2.5 py-1 text-[11px] text-zinc-200 hover:bg-zinc-700"
        >
          Refresh Metrics
        </button>
      </div>

      <div className="grid gap-2">
        {stats.map((s) => (
          <div
            key={s.name}
            onClick={() => void loadLogs(s.name)}
            className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-xs ${
              selectedContainer === s.name
                ? 'border-indigo-500 bg-indigo-950/30'
                : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'
            }`}
          >
            <span className="font-medium text-zinc-100">{s.name}</span>
            <div className="flex gap-4 text-zinc-400">
              <span>CPU: <strong className="text-zinc-200">{s.cpuPercent}</strong></span>
              <span>MEM: <strong className="text-zinc-200">{s.memUsage}</strong></span>
              <span>NET: <strong className="text-zinc-200">{s.netIO}</strong></span>
            </div>
          </div>
        ))}
        {stats.length === 0 && (
          <p className="text-xs text-zinc-500">No running containers for this lab.</p>
        )}
      </div>

      <div className="flex flex-1 min-h-0 flex-col overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/60">
        <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-1.5 text-xs text-zinc-400">
          <span>Logs: {selectedContainer ?? 'None'}</span>
          {selectedContainer && (
            <button
              onClick={() => void loadLogs(selectedContainer)}
              className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] text-zinc-200 hover:bg-zinc-700"
            >
              Refresh Logs
            </button>
          )}
        </div>
        <pre className="flex-1 overflow-auto p-3 font-mono text-[11px] text-zinc-300 whitespace-pre-wrap">
          {logs || 'Select a running container to inspect its logs.'}
        </pre>
      </div>
    </div>
  );
}

