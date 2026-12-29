import { lazy, Suspense, useState } from 'react';
import { useParams } from 'react-router-dom';

const ContainerInspector = lazy(() => import('../components/ContainerInspector').then((m) => ({ default: m.ContainerInspector })));
const TerminalWorkspace = lazy(() => import('../components/TerminalWorkspace').then((m) => ({ default: m.TerminalWorkspace })));
const TopologyViewer = lazy(() => import('../components/TopologyViewer').then((m) => ({ default: m.TopologyViewer })));

export function LabWorkspace() {
  const { labId = 'linux-privesc-01' } = useParams<{ labId: string }>();
  const [status, setStatus] = useState<'stopped' | 'starting' | 'running' | 'error'>('stopped');
  const [activeTab, setActiveTab] = useState<'terminal' | 'topology' | 'containers'>('terminal');
  const [serviceUrl, setServiceUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [flag, setFlag] = useState('');
  const [validationResult, setValidationResult] = useState<{ ok: boolean; text: string } | null>(null);

  const handleStart = async () => {
    setErrorMsg(null);
    setServiceUrl(null);
    setStatus('starting');
    const res = await window.desktopAPI.startLab(labId);
    if (res.ok) {
      setServiceUrl(res.data?.serviceUrl ?? null);
      setStatus('running');
    } else {
      setStatus('error');
      setErrorMsg(res.error?.message ?? 'Failed to start lab container');
    }
  };

  const handleStop = async () => {
    setErrorMsg(null);
    setServiceUrl(null);
    await window.desktopAPI.stopLab(labId);
    setStatus('stopped');
  };

  const handleFlagSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flag.trim()) return;
    const res = await window.desktopAPI.validateFlag(labId, flag.trim());
    if (res.ok && res.data) {
      setValidationResult({ ok: res.data.correct, text: res.data.message });
      if (res.data.correct) setFlag('');
    } else {
      setValidationResult({ ok: false, text: res.error?.message ?? 'Validation failed' });
    }
  };

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 p-4">
        <div>
          <h1 className="text-lg font-semibold">{labId}</h1>
          <p className="text-xs text-zinc-400">
            Status: <span className="capitalize text-zinc-200">{status}</span>
            {errorMsg && <span className="ml-2 text-red-400">({errorMsg})</span>}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleStart}
            disabled={status === 'starting' || status === 'running'}
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            {status === 'starting' ? 'Starting...' : 'Start'}
          </button>
          <button
            onClick={handleStop}
            className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
          >
            Stop
          </button>
          <button
            onClick={async () => {
              await handleStop();
              await handleStart();
            }}
            className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
          >
            Reset
          </button>
          <button
            onClick={async () => {
              setErrorMsg(null);
              await window.desktopAPI.removeLab(labId);
              setStatus('stopped');
            }}
            className="rounded-lg bg-red-900/60 px-3 py-1.5 text-xs font-medium text-red-200 hover:bg-red-800/80"
          >
            Remove
          </button>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-12 gap-4 min-h-0">
        <div className="col-span-4 flex flex-col gap-4 overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <div>
            <h2 className="text-sm font-semibold">Objectives</h2>
            <p className="mt-1 text-xs text-zinc-400">
              Start the isolated lab container, inspect the environment via the integrated terminal, and submit the captured flag.
            </p>
          </div>
          <form onSubmit={handleFlagSubmit} className="mt-auto space-y-2 border-t border-zinc-800 pt-4">
            <label className="block text-xs font-medium text-zinc-300">Submit Flag</label>
            <input
              type="text"
              value={flag}
              onChange={(e) => setFlag(e.target.value)}
              placeholder="FLAG{...}"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
            >
              Validate Flag
            </button>
            {validationResult && (
              <p className={`text-xs ${validationResult.ok ? 'text-emerald-400' : 'text-red-400'}`}>
                {validationResult.text}
              </p>
            )}
          </form>
        </div>

        <div className="col-span-8 flex min-h-[360px] flex-col gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('terminal')}
              className={`rounded-lg px-3 py-1 text-xs font-medium ${
                activeTab === 'terminal' ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              Terminal
            </button>
            <button
              onClick={() => setActiveTab('topology')}
              className={`rounded-lg px-3 py-1 text-xs font-medium ${
                activeTab === 'topology' ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              Network Topology
            </button>
            <button
              onClick={() => setActiveTab('containers')}
              className={`rounded-lg px-3 py-1 text-xs font-medium ${
                activeTab === 'containers' ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              Containers & Logs
            </button>
          </div>
          {serviceUrl && (
            <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5">
              <div className="flex items-center gap-3">
                <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[10px] font-medium text-indigo-300">SERVICE TARGET</span>
                <code className="text-xs text-emerald-400">{serviceUrl}</code>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => void navigator.clipboard.writeText(serviceUrl)}
                  className="rounded-lg bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-zinc-700"
                >
                  Copy
                </button>
                <a
                  href={serviceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-500"
                >
                  Open
                </a>
              </div>
            </div>
          )}
          <Suspense fallback={<div className="flex h-full items-center justify-center text-xs text-zinc-400">Loading...</div>}>
            {activeTab === 'topology' ? (
              <div className="flex-1 min-h-0">
                <TopologyViewer labId={labId} />
              </div>
            ) : activeTab === 'containers' ? (
              <div className="flex-1 min-h-0">
                <ContainerInspector labId={labId} />
              </div>
            ) : (
              !(serviceUrl && (labId === 'lab-003' || labId === 'lab-007')) && (
                <div className="flex-1 min-h-0">
                  <TerminalWorkspace defaultMode="lab" labId={labId} active={status === 'running'} />
                </div>
              )
            )}
          </Suspense>
        </div>
      </div>
    </div>
  );
}
