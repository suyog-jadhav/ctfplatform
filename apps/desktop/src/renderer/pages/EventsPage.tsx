import { useEffect, useState } from 'react';

interface CtfEvent {
  id: string;
  slug: string;
  title: string;
  status: string;
}

interface ScoreEntry {
  rank: number;
  userId: string;
  score: number;
}

export function EventsPage() {
  const [events, setEvents] = useState<CtfEvent[]>([]);
  const [scoreboard, setScoreboard] = useState<ScoreEntry[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const apiBase = 'http://localhost:3001/api/v1';

  useEffect(() => {
    void fetch(`${apiBase}/events`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data: CtfEvent[]) => {
        setEvents(data);
        if (data[0]) {
          void fetch(`${apiBase}/events/${data[0].id}/scoreboard`)
            .then((r) => (r.ok ? r.json() : []))
            .then((sb: ScoreEntry[]) => setScoreboard(sb))
            .catch(() => {});
        }
      })
      .catch(() => {});
  }, []);

  const handleRegister = async (eventId: string) => {
    try {
      const res = await fetch(`${apiBase}/events/${eventId}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'local-dev-user' }),
      });
      if (res.ok) {
        setStatusMsg(`Registered for ${eventId}`);
        const sbRes = await fetch(`${apiBase}/events/${eventId}/scoreboard`);
        if (sbRes.ok) setScoreboard((await sbRes.json()) as ScoreEntry[]);
      }
    } catch {
      setStatusMsg('Backend offline.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">CTF Events & Scoreboard</h1>
        {statusMsg && <p className="mt-1 text-xs text-emerald-400">{statusMsg}</p>}
      </div>

      <div className="grid gap-4">
        {events.map((ev) => (
          <div key={ev.id} className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 p-4">
            <div>
              <h2 className="font-medium text-zinc-100">{ev.title}</h2>
              <p className="text-xs text-zinc-400">Status: <span className="capitalize text-emerald-400">{ev.status}</span></p>
            </div>
            <button
              onClick={() => void handleRegister(ev.id)}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
            >
              Register
            </button>
          </div>
        ))}
        {events.length === 0 && (
          <p className="text-xs text-zinc-500">No active events (start backend on port 3001 to load events).</p>
        )}
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
        <h2 className="text-sm font-semibold text-zinc-200">Scoreboard</h2>
        <div className="mt-3 space-y-2">
          {scoreboard.map((row) => (
            <div key={row.userId} className="flex justify-between rounded bg-zinc-950 px-3 py-2 text-xs">
              <span>#{row.rank} {row.userId}</span>
              <span className="font-medium text-indigo-300">{row.score} pts</span>
            </div>
          ))}
          {scoreboard.length === 0 && <p className="text-xs text-zinc-500">No registered players yet.</p>}
        </div>
      </div>
    </div>
  );
}

