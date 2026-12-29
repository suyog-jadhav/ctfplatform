export type PlatformOS = 'linux' | 'windows' | 'unknown';

export interface SystemCapabilities {
  os: PlatformOS;
  dockerAvailable: boolean;
  dockerVersion?: string;
  agentConnected: boolean;
  cloudConnected: boolean;
  hostShell: string;
}

export type LabDifficulty = 'beginner' | 'intermediate' | 'advanced';
export type LabStatus = 'not_started' | 'pulling' | 'starting' | 'running' | 'stopped' | 'error' | 'completed';

export interface LabSummary {
  id: string;
  name: string;
  description: string;
  difficulty: LabDifficulty;
  category: string;
  estimatedMinutes: number;
  version: string;
  status: LabStatus;
  image: string;
}

export interface AuthSession {
  userId: string;
  email: string;
  displayName: string;
  isLocalDevMode: boolean;
}

export interface TopologyContainer {
  id: string;
  name: string;
  role: string;
  image: string;
  state: string;
  health: string;
  ipAddress: string;
  publishedPorts: string[];
}

export interface LabTopology {
  labId: string;
  networkName: string;
  subnet: string;
  containers: TopologyContainer[];
}

export interface ContainerStats {
  name: string;
  cpuPercent: string;
  memUsage: string;
  netIO: string;
}

export interface IPCResult<T> {
  ok: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface DesktopAPI {
  getCapabilities: () => Promise<IPCResult<SystemCapabilities>>;
  getAuthSession: () => Promise<IPCResult<AuthSession | null>>;
  loginLocalDev: (email: string) => Promise<IPCResult<AuthSession>>;
  logout: () => Promise<IPCResult<void>>;
  listLabs: () => Promise<IPCResult<LabSummary[]>>;
  startLab: (labId: string) => Promise<IPCResult<{ containerName: string; serviceUrl?: string }>>;
  stopLab: (labId: string) => Promise<IPCResult<void>>;
  removeLab: (labId: string) => Promise<IPCResult<void>>;
  getLabTopology: (labId: string) => Promise<IPCResult<LabTopology>>;
  getContainerStats: (labId: string) => Promise<IPCResult<ContainerStats[]>>;
  getContainerLogs: (containerName: string) => Promise<IPCResult<string>>;
  cleanupOrphans: () => Promise<IPCResult<{ removed: number }>>;
  clearWorkspace: (labId: string) => Promise<IPCResult<void>>;
  validateFlag: (labId: string, flag: string) => Promise<IPCResult<{ correct: boolean; message: string }>>;
  spawnTerminal: (sessionId: string, mode: 'host' | 'lab', labId?: string) => Promise<IPCResult<void>>;
  sendTerminalInput: (sessionId: string, data: string) => void;
  killTerminal: (sessionId: string) => void;
  onTerminalData: (cb: (sessionId: string, data: string) => void) => () => void;
}

