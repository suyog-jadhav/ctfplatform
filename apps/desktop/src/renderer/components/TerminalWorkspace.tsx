import { useState } from 'react';
import { TerminalPanel } from './TerminalPanel';

interface TerminalTab {
  id: string;
  label: string;
  mode: 'host' | 'lab';
}

interface TerminalWorkspaceProps {
  defaultMode: 'host' | 'lab';
  labId?: string;
  active?: boolean;
}

export function TerminalWorkspace({ defaultMode, labId, active = true }: TerminalWorkspaceProps) {
  const [tabs, setTabs] = useState<TerminalTab[]>([
    { id: 'tab-1', label: defaultMode === 'lab' ? `${labId ?? 'lab'} #1` : 'Host #1', mode: defaultMode },
  ]);
  const [selectedId, setSelectedId] = useState('tab-1');
  const [splitView, setSplitView] = useState(false);

  const addTab = (mode: 'host' | 'lab') => {
    const id = `tab-${Date.now()}`;
    const label = mode === 'lab' ? `${labId ?? 'lab'} #${tabs.length + 1}` : `Host #${tabs.length + 1}`;
    setTabs((prev) => [...prev, { id, label, mode }]);
    setSelectedId(id);
  };

  const closeTab = (id: string) => {
    if (tabs.length === 1) return;
    const next = tabs.filter((t) => t.id !== id);
    setTabs(next);
    if (selectedId === id) setSelectedId(next[0].id);
  };

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/80 px-2 py-1">
        <div className="flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <div
              key={tab.id}
              className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs cursor-pointer ${
                selectedId === tab.id ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
              onClick={() => setSelectedId(tab.id)}
            >
              <span>{tab.label}</span>
              {tabs.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    closeTab(tab.id);
                  }}
                  className="text-[10px] opacity-75 hover:opacity-100"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {labId && (
            <button
              onClick={() => addTab('lab')}
              className="rounded bg-zinc-800 px-2 py-1 text-[11px] text-zinc-200 hover:bg-zinc-700"
            >
              + Lab Tab
            </button>
          )}
          <button
            onClick={() => addTab('host')}
            className="rounded bg-zinc-800 px-2 py-1 text-[11px] text-zinc-200 hover:bg-zinc-700"
          >
            + Host Tab
          </button>
          <button
            onClick={() => setSplitView((s) => !s)}
            className={`rounded px-2 py-1 text-[11px] ${
              splitView ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
            }`}
          >
            {splitView ? 'Unsplit' : 'Split'}
          </button>
        </div>
      </div>

      <div className={`grid flex-1 min-h-0 gap-2 ${splitView ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {tabs.map((tab) => {
          const isVisible = splitView ? tab.id === selectedId || tab.id === tabs[tabs.length - 1]?.id : tab.id === selectedId;
          return (
            <div key={tab.id} className={isVisible ? 'h-full min-h-0' : 'hidden'}>
              <TerminalPanel mode={tab.mode} labId={labId} title={tab.label} active={active} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

