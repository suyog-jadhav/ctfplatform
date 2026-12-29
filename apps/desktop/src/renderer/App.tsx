import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import type { AuthSession, DesktopAPI, LabSummary, SystemCapabilities } from '@lab-platform/shared-types';
import { TerminalWorkspace } from './components/TerminalWorkspace';
import { AdminPage } from './pages/AdminPage';
import { EventsPage } from './pages/EventsPage';
import { LabWorkspace } from './pages/LabWorkspace';

declare global {
  interface Window {
    desktopAPI: DesktopAPI;
  }
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard' },
  { to: '/explore', label: 'Explore Labs' },
  { to: '/my-labs', label: 'My Labs' },
  { to: '/terminal', label: 'Terminal' },
  { to: '/events', label: 'CTF Events' },
  { to: '/admin', label: 'Admin' },
  { to: '/progress', label: 'Progress' },
  { to: '/settings', label: 'Settings' },
];

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [caps, setCaps] = useState<SystemCapabilities | null>(null);
  const [labs, setLabs] = useState<LabSummary[]>([]);
  const [email, setEmail] = useState('dev@local.test');

  useEffect(() => {
    if (!window.desktopAPI) return;
    void window.desktopAPI.getAuthSession().then((r) => r.ok && setSession(r.data ?? null));
    void window.desktopAPI.getCapabilities().then((r) => r.ok && r.data && setCaps(r.data));
    void window.desktopAPI.listLabs().then((r) => r.ok && r.data && setLabs(r.data));
  }, []);

  if (!window.desktopAPI) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-6 text-center">
        <div className="max-w-md rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <h1 className="text-lg font-semibold text-zinc-100">Electron Preload Required</h1>
          <p className="mt-2 text-sm text-zinc-400">
            <code>window.desktopAPI</code> is only available inside the Electron desktop application, not a standard web browser.
          </p>
        </div>
      </div>
    );
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await window.desktopAPI.loginLocalDev(email);
    if (res.ok && res.data) setSession(res.data);
  };

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-6">
        <form onSubmit={handleLogin} className="w-full max-w-sm rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-xl">
          <h1 className="text-lg font-semibold text-zinc-100">Lab Execution Platform</h1>
          <p className="mt-1 text-xs text-zinc-400">Local Development Authentication Mode</p>
          <label className="mt-4 block text-xs font-medium text-zinc-300">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-indigo-500 focus:outline-none"
            required
          />
          <button
            type="submit"
            className="mt-4 w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Sign In (Local Dev)
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100">
      <aside className="flex w-56 flex-col border-r border-zinc-800 bg-zinc-900/50 p-4">
        <div className="mb-6 px-2">
          <div className="text-sm font-semibold tracking-tight">LabPlatform</div>
          <div className="text-xs text-zinc-400">{session.displayName}</div>
        </div>
        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm transition-colors ${
                  isActive ? 'bg-indigo-600/20 text-indigo-300 font-medium' : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-zinc-800 pt-3 text-xs text-zinc-500">
          <div>Agent: {caps?.agentConnected ? 'Connected' : 'Disconnected'}</div>
          <div>Docker: {caps?.dockerAvailable ? 'Ready' : 'Unavailable'}</div>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto p-6">
        <Routes>
          <Route
            path="/"
            element={
              <div>
                <h1 className="text-xl font-semibold">Dashboard</h1>
                <p className="mt-1 text-sm text-zinc-400">Welcome back, {session.displayName}.</p>
                <div className="mt-6 grid grid-cols-3 gap-4">
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                    <div className="text-xs text-zinc-400">Available Labs</div>
                    <div className="mt-1 text-2xl font-semibold">{labs.length}</div>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                    <div className="text-xs text-zinc-400">Host OS</div>
                    <div className="mt-1 text-2xl font-semibold capitalize">{caps?.os ?? '...'}</div>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                    <div className="text-xs text-zinc-400">Cloud Sync</div>
                    <div className="mt-1 text-2xl font-semibold">{caps?.cloudConnected ? 'Online' : 'Offline'}</div>
                  </div>
                </div>
              </div>
            }
          />
          <Route
            path="/explore"
            element={
              <div>
                <h1 className="text-xl font-semibold">Explore Labs</h1>
                <div className="mt-4 grid gap-4">
                  {labs.map((lab) => (
                    <div key={lab.id} className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                      <div className="flex items-center justify-between">
                        <h2 className="font-medium">{lab.name}</h2>
                        <span className="rounded bg-zinc-800 px-2 py-0.5 text-xs capitalize text-zinc-300">{lab.difficulty}</span>
                      </div>
                      <p className="mt-1 text-sm text-zinc-400">{lab.description}</p>
                      <Link
                        to={`/workspace/${lab.id}`}
                        className="mt-3 inline-block rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
                      >
                        Open Workspace
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            }
          />
          <Route path="/my-labs" element={<h1 className="text-xl font-semibold">My Labs</h1>} />
          <Route
            path="/terminal"
            element={
              <div className="h-full">
                <TerminalWorkspace defaultMode="host" />
              </div>
            }
          />
          <Route path="/workspace/:labId" element={<LabWorkspace />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/progress" element={<h1 className="text-xl font-semibold">Progress</h1>} />
          <Route
            path="/settings"
            element={
              <div className="space-y-4">
                <h1 className="text-xl font-semibold">Settings & Diagnostics</h1>
                <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4 text-sm space-y-2">
                  <div>OS: <span className="text-zinc-300 capitalize">{caps?.os ?? 'unknown'}</span></div>
                  <div>Host Shell: <code className="text-indigo-300">{caps?.hostShell ?? '...'}</code></div>
                  <div>Docker: <span className={caps?.dockerAvailable ? 'text-emerald-400' : 'text-red-400'}>{caps?.dockerAvailable ? `Ready (${caps.dockerVersion})` : 'Unavailable'}</span></div>
                  <div>Local Agent: <span className={caps?.agentConnected ? 'text-emerald-400' : 'text-red-400'}>{caps?.agentConnected ? 'Connected' : 'Disconnected'}</span></div>
                </div>
                <button
                  onClick={() => void window.desktopAPI.cleanupOrphans()}
                  className="rounded-lg bg-red-900/60 px-4 py-2 text-xs font-medium text-red-200 hover:bg-red-800/80"
                >
                  Cleanup Orphaned Lab Containers & Networks
                </button>
              </div>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

