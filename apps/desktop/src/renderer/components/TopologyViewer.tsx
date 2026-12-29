import { useCallback, useEffect, useState } from 'react';
import { Background, Controls, ReactFlow, type Edge, type Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { LabTopology } from '@lab-platform/shared-types';

interface TopologyViewerProps {
  labId: string;
}

export function TopologyViewer({ labId }: TopologyViewerProps) {
  const [topology, setTopology] = useState<LabTopology | null>(null);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);

  const loadTopology = useCallback(async () => {
    const res = await window.desktopAPI.getLabTopology(labId);
    if (!res.ok || !res.data) return;
    setTopology(res.data);

    const netNode: Node = {
      id: 'network',
      position: { x: 240, y: 140 },
      data: { label: `${res.data.networkName || 'bridge'}\n${res.data.subnet || '172.17.0.0/16'}` },
      style: {
        background: '#1e1b4b',
        color: '#c7d2fe',
        border: '1px solid #4f46e5',
        borderRadius: 10,
        fontSize: 12,
        padding: 10,
        whiteSpace: 'pre-line',
        textAlign: 'center',
      },
    };

    const containerNodes: Node[] = res.data.containers.map((c, idx) => ({
      id: c.id || c.name,
      position: { x: 40 + idx * 230, y: idx === 0 ? 10 : 270 },
      data: {
        label: `${c.name} (${c.role})\nIP: ${c.ipAddress || 'N/A'}\nState: ${c.state}${
          c.publishedPorts.length ? `\nPorts: ${c.publishedPorts.join(', ')}` : '\nInternal only'
        }`,
      },
      style: {
        background: '#18181b',
        color: '#e4e4e7',
        border: c.state === 'running' ? '1px solid #10b981' : '1px solid #ef4444',
        borderRadius: 10,
        fontSize: 11,
        padding: 10,
        whiteSpace: 'pre-line',
        width: 200,
      },
    }));

    const containerEdges: Edge[] = res.data.containers.map((c) => ({
      id: `e-${c.id || c.name}`,
      source: 'network',
      target: c.id || c.name,
      animated: c.state === 'running',
      style: { stroke: '#6366f1' },
    }));

    setNodes([netNode, ...containerNodes]);
    setEdges(containerEdges);
  }, [labId]);

  useEffect(() => {
    void loadTopology();
  }, [loadTopology]);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/70 px-3 py-1.5 text-xs text-zinc-400">
        <span>Network Topology ({topology?.containers.length ?? 0} containers)</span>
        <button
          onClick={() => void loadTopology()}
          className="rounded bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-200 hover:bg-zinc-700"
        >
          Refresh
        </button>
      </div>
      <div className="flex-1">
        <ReactFlow nodes={nodes} edges={edges} fitView>
          <Background color="#27272a" gap={16} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}
