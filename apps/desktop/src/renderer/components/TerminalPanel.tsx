import { useEffect, useId, useRef, useState } from 'react';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';

interface TerminalPanelProps {
  mode: 'host' | 'lab';
  labId?: string;
  title?: string;
  active?: boolean;
}

export function TerminalPanel({ mode, labId, title, active = true }: TerminalPanelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const termRef = useRef<Terminal | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const sessionId = useId();

  useEffect(() => {
    if (!containerRef.current || !active) return;

    const term = new Terminal({
      cursorBlink: true,
      fontSize: 13,
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      theme: {
        background: '#09090b',
        foreground: '#e4e4e7',
        cursor: '#818cf8',
      },
    });
    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(containerRef.current);
    fitAddon.fit();
    termRef.current = term;

    const unsubscribe = window.desktopAPI.onTerminalData((sid, data) => {
      if (sid === sessionId) term.write(data);
    });

    const disposable = term.onData((data) => {
      window.desktopAPI.sendTerminalInput(sessionId, data);
    });

    term.attachCustomKeyEventHandler((ev) => {
      if (ev.type !== 'keydown') return true;
      const isCopy = (ev.ctrlKey && ev.shiftKey && ev.key === 'C') || (ev.ctrlKey && !ev.shiftKey && ev.key === 'c' && term.hasSelection());
      if (isCopy) {
        void navigator.clipboard.writeText(term.getSelection());
        return false;
      }
      const isPaste = (ev.ctrlKey && ev.shiftKey && ev.key === 'V') || (ev.ctrlKey && !ev.shiftKey && ev.key === 'v');
      if (isPaste) {
        void navigator.clipboard.readText().then((text) => {
          if (text) window.desktopAPI.sendTerminalInput(sessionId, text);
        });
        return false;
      }
      return true;
    });

    void window.desktopAPI.spawnTerminal(sessionId, mode, labId);

    const onResize = () => fitAddon.fit();
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      disposable.dispose();
      unsubscribe();
      window.desktopAPI.killTerminal(sessionId);
      term.dispose();
    };
  }, [mode, labId, active, sessionId]);

  return (
    <div
      className={`flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 ${
        fullscreen ? 'fixed inset-4 z-50 shadow-2xl' : 'h-full'
      }`}
    >
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/70 px-3 py-1.5 text-xs text-zinc-400">
        <span>{title ?? (mode === 'host' ? 'Host Shell' : 'Lab Container Shell')}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => termRef.current?.clear()}
            className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-300 hover:bg-zinc-700"
          >
            Clear
          </button>
          <button
            onClick={() => setFullscreen((f) => !f)}
            className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-300 hover:bg-zinc-700"
          >
            {fullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          </button>
          <span className="rounded bg-zinc-800 px-1.5 py-0.5 uppercase text-[10px] text-zinc-300">{mode}</span>
        </div>
      </div>
      <div ref={containerRef} className="flex-1 p-2" />
    </div>
  );
}
