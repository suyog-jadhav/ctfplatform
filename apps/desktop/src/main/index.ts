import { app, BrowserWindow, ipcMain } from 'electron';
import { execFile, spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type { AuthSession, ContainerStats, IPCResult, LabSummary, LabTopology, SystemCapabilities } from '@lab-platform/shared-types';
import { AgentClient } from './agentClient';

const execFileAsync = promisify(execFile);
const terminals = new Map<string, ChildProcessWithoutNullStreams>();
const agentClient = new AgentClient();

let mainWindow: BrowserWindow | null = null;
let currentSession: AuthSession | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 1024,
    minHeight: 680,
    backgroundColor: '#09090b',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    void mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    void mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }
}

ipcMain.handle('system:getCapabilities', async (): Promise<IPCResult<SystemCapabilities>> => {
  try {
    const caps = await agentClient.request<SystemCapabilities>('/v1/capabilities');
    return {
      ok: true,
      data: {
        ...caps,
        cloudConnected: false,
      },
    };
  } catch {
    const osName = process.platform === 'win32' ? 'windows' : process.platform === 'linux' ? 'linux' : 'unknown';
    return {
      ok: true,
      data: {
        os: osName,
        dockerAvailable: false,
        agentConnected: false,
        cloudConnected: false,
        hostShell: process.platform === 'win32' ? 'powershell.exe' : process.env.SHELL || '/bin/bash',
      },
    };
  }
});

ipcMain.handle('auth:getSession', async (): Promise<IPCResult<AuthSession | null>> => {
  return { ok: true, data: currentSession };
});

ipcMain.handle('auth:loginLocalDev', async (_event, email: string): Promise<IPCResult<AuthSession>> => {
  if (!email || !email.includes('@')) {
    return { ok: false, error: { code: 'INVALID_EMAIL', message: 'Valid email is required' } };
  }
  currentSession = {
    userId: 'local-dev-user',
    email,
    displayName: email.split('@')[0],
    isLocalDevMode: true,
  };
  return { ok: true, data: currentSession };
});

ipcMain.handle('auth:logout', async (): Promise<IPCResult<void>> => {
  currentSession = null;
  return { ok: true };
});

const FALLBACK_LABS: LabSummary[] = [
  { id: 'lab-001', name: 'Hello Container', description: 'Single Ubuntu-based container for basic Linux exercises.', difficulty: 'beginner', category: 'Linux Fundamentals', estimatedMinutes: 15, version: '1.0.0', status: 'not_started', image: 'lab-platform/lab-001:1.0.0' },
  { id: 'lab-002', name: 'Kali Attack Station', description: 'Custom Kali Linux container with persistent /workspace.', difficulty: 'beginner', category: 'Attack Environments', estimatedMinutes: 30, version: '1.0.0', status: 'not_started', image: 'lab-platform/lab-002-kali:1.0.0' },
  { id: 'lab-003', name: 'Web Exploitation (Juice Shop)', description: 'Service-only OWASP Juice Shop target on a dynamic localhost port.', difficulty: 'intermediate', category: 'Web Security', estimatedMinutes: 45, version: '1.0.0', status: 'not_started', image: 'bkimminich/juice-shop:latest' },
  { id: 'lab-004', name: 'Internal Network', description: 'Multi-container isolated network (10.10.40.0/24) with Kali, web, and db.', difficulty: 'intermediate', category: 'Network Security', estimatedMinutes: 60, version: '1.0.0', status: 'not_started', image: 'lab-platform/lab-002-kali:1.0.0' },
  { id: 'lab-005', name: 'Linux Privilege Escalation', description: 'Controlled privilege escalation exercise starting as student.', difficulty: 'intermediate', category: 'Linux Security', estimatedMinutes: 45, version: '1.0.0', status: 'not_started', image: 'lab-platform/lab-005-privesc:1.0.0' },
  { id: 'lab-006', name: 'Multi-Service CTF', description: 'Hybrid CTF environment with Kali, vulnerable web, and internal db.', difficulty: 'advanced', category: 'CTF', estimatedMinutes: 90, version: '1.0.0', status: 'not_started', image: 'lab-platform/lab-002-kali:1.0.0' },
  { id: 'lab-007', name: 'SmartHome Boot2Root', description: 'Enterprise smart-home device management gateway (Web + Linux PrivEsc Boot2Root).', difficulty: 'intermediate', category: 'Boot2Root', estimatedMinutes: 60, version: '1.0.0', status: 'not_started', image: 'lab-platform/smarthome-boot2root:1.0.0' },
];

ipcMain.handle('labs:list', async (): Promise<IPCResult<LabSummary[]>> => {
  const backendUrl = process.env.CLOUD_API_URL || 'http://localhost:3001/api/v1';
  try {
    const resp = await fetch(`${backendUrl}/labs`);
    if (resp.ok) {
      const labs = (await resp.json()) as LabSummary[];
      return { ok: true, data: labs };
    }
  } catch {
    // Fallback to local catalog when cloud backend is offline
  }
  return { ok: true, data: FALLBACK_LABS };
});

ipcMain.handle('lab:start', async (_event, labId: string): Promise<IPCResult<{ containerName: string; serviceUrl?: string }>> => {
  const safeId = labId.replace(/[^a-zA-Z0-9_-]/g, '');
  const containerName = `lab-${safeId}`;
  const labEntry = FALLBACK_LABS.find((l) => l.id === safeId);
  const image = labEntry?.image ?? 'alpine:3.20';

  if (safeId === 'lab-006') {
    const netName = 'labnet-lab-006';
    try {
      await execFileAsync('docker', ['rm', '-f', containerName, 'lab-lab-006-web', 'lab-lab-006-db']).catch(() => {});
      await execFileAsync('docker', ['network', 'rm', netName]).catch(() => {});
      await execFileAsync('docker', ['network', 'create', '--subnet=10.10.60.0/24', netName]);
      await execFileAsync('docker', [
        'run', '-d', '--rm', '--name', 'lab-lab-006-db', '--network', netName, '--ip', '10.10.60.20',
        '-e', 'POSTGRES_PASSWORD=ctfpass', 'postgres:16-alpine',
      ]);
      await execFileAsync('docker', [
        'run', '-d', '--rm', '--name', 'lab-lab-006-web', '--network', netName, '--ip', '10.10.60.10',
        '-p', '127.0.0.1:0:3000', 'bkimminich/juice-shop:latest',
      ]);
      const workspaceDir = path.join(os.homedir(), 'LabPlatform', 'workspaces', safeId);
      fs.mkdirSync(workspaceDir, { recursive: true });
      await execFileAsync('docker', [
        'run', '-d', '--rm', '--name', containerName, '--network', netName, '--ip', '10.10.60.5',
        '--cap-drop=ALL', '--cap-add=NET_RAW', '--cap-add=NET_ADMIN', '--cap-add=NET_BIND_SERVICE',
        '-v', `${workspaceDir}:/workspace`,
        'lab-platform/lab-002-kali:1.0.0', 'sleep', 'infinity',
      ]);
      const { stdout } = await execFileAsync('docker', ['port', 'lab-lab-006-web', '3000']);
      const match = stdout.trim().match(/:(\d+)/);
      const serviceUrl = match ? `http://lab-006.localhost:${match[1]}` : undefined;
      return { ok: true, data: { containerName, serviceUrl } };
    } catch (err) {
      return { ok: false, error: { code: 'DOCKER_START_FAILED', message: String(err) } };
    }
  }
  const isServiceOnly = safeId === 'lab-003' || safeId === 'lab-007' || image.includes('juice-shop');
  const servicePort = safeId === 'lab-007' ? '5000' : '3000';
  try {
    await execFileAsync('docker', ['rm', '-f', containerName]).catch(() => {});
    const isKali = image.includes('kali');
    const args = [
      'run', '-d', '--rm',
      '--name', containerName,
      ...(safeId === 'lab-007' ? [] : ['--cap-drop=ALL']),
      ...(isKali ? ['--cap-add=NET_RAW', '--cap-add=NET_ADMIN', '--cap-add=NET_BIND_SERVICE'] : []),
      ...(safeId === 'lab-005' || safeId === 'lab-007' || isKali ? [] : ['--security-opt=no-new-privileges:true']),
      ...(isServiceOnly ? ['-p', `127.0.0.1:0:${servicePort}`] : []),
      ...(safeId === 'lab-007' ? ['-p', '127.0.0.1:2222:22'] : []),
      '--memory=512m',
      '--cpus=1',
      '--pids-limit=128',
      image,
    ];
    if (!isServiceOnly) {
      args.push('sleep', 'infinity');
    }
    await execFileAsync('docker', args);
    let serviceUrl: string | undefined;
    if (isServiceOnly) {
      const { stdout } = await execFileAsync('docker', ['port', containerName, servicePort]);
      const match = stdout.trim().match(/:(\d+)/);
      if (match) serviceUrl = `http://${safeId}.localhost:${match[1]}`;
    }
    return { ok: true, data: { containerName, serviceUrl } };
  } catch (err) {
    return { ok: false, error: { code: 'DOCKER_START_FAILED', message: String(err) } };
  }
});

ipcMain.handle('lab:stop', async (_event, labId: string): Promise<IPCResult<void>> => {
  const safeId = labId.replace(/[^a-zA-Z0-9_-]/g, '');
  try {
    await agentClient.request('/v1/labs/stop', 'POST', { labId: safeId }).catch(() => {});
    if (safeId === 'lab-006') {
      await execFileAsync('docker', ['rm', '-f', `lab-${safeId}`, 'lab-lab-006-web', 'lab-lab-006-db']).catch(() => {});
      await execFileAsync('docker', ['network', 'rm', 'labnet-lab-006']).catch(() => {});
      return { ok: true };
    }
    await execFileAsync('docker', ['rm', '-f', `lab-${safeId}`]).catch(() => {});
    return { ok: true };
  } catch (err) {
    return { ok: false, error: { code: 'DOCKER_STOP_FAILED', message: String(err) } };
  }
});

ipcMain.handle('lab:remove', async (_event, labId: string): Promise<IPCResult<void>> => {
  const safeId = labId.replace(/[^a-zA-Z0-9_-]/g, '');
  const labEntry = FALLBACK_LABS.find((l) => l.id === safeId);
  try {
    await agentClient.request('/v1/labs/remove', 'POST', { labId: safeId }).catch(() => {});
    await execFileAsync('docker', ['rm', '-f', `lab-${safeId}`]).catch(() => {});
    if (labEntry?.image) {
      await execFileAsync('docker', ['rmi', '-f', labEntry.image]).catch(() => {});
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: { code: 'DOCKER_REMOVE_FAILED', message: String(err) } };
  }
});

ipcMain.handle(
  'lab:validateFlag',
  async (_event, labId: string, flag: string): Promise<IPCResult<{ correct: boolean; message: string }>> => {
    const backendUrl = process.env.CLOUD_API_URL || 'http://localhost:3001/api/v1';
    try {
      const resp = await fetch(`${backendUrl}/validation/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentSession?.userId ?? 'local-dev-user',
          labId,
          flag,
        }),
      });
      const data = (await resp.json()) as { correct?: boolean; message?: string };
      if (!resp.ok) {
        return { ok: false, error: { code: `HTTP_${resp.status}`, message: data.message ?? 'Validation failed' } };
      }
      return { ok: true, data: { correct: Boolean(data.correct), message: data.message ?? '' } };
    } catch (err) {
      try {
        await agentClient.request('/v1/sync/enqueue', 'POST', {
          id: `${labId}-${Date.now()}`,
          labId,
          type: 'flag_attempt',
          payload: flag,
        });
        return {
          ok: true,
          data: { correct: false, message: 'Cloud offline. Flag queued locally for automatic sync.' },
        };
      } catch {
        return { ok: false, error: { code: 'CLOUD_UNAVAILABLE', message: `Backend unreachable: ${String(err)}` } };
      }
    }
  }
);

ipcMain.handle('terminal:spawn', async (_event, sessionId: string, mode: 'host' | 'lab', labId?: string): Promise<IPCResult<void>> => {
  const existing = terminals.get(sessionId);
  if (existing) existing.kill();

  let proc: ChildProcessWithoutNullStreams;
  const env = { ...process.env, TERM: 'xterm-256color' };
  if (mode === 'lab' && labId) {
    const safeId = labId.replace(/[^a-zA-Z0-9_-]/g, '');
    const shellCmd = 'if [ -x /bin/bash ]; then exec /bin/bash; else exec /bin/sh; fi';
    proc = process.platform === 'win32'
      ? spawn('docker', ['exec', '-i', `lab-${safeId}`, '/bin/sh', '-c', shellCmd], { env })
      : spawn('python3', ['-c', `import pty; pty.spawn(['docker', 'exec', '-it', 'lab-${safeId}', '/bin/sh', '-c', '${shellCmd}'])`], { env });
  } else {
    const shell = process.platform === 'win32' ? 'powershell.exe' : process.env.SHELL || '/bin/bash';
    proc = process.platform === 'win32'
      ? spawn(shell, [], { env })
      : spawn('python3', ['-c', `import pty; pty.spawn('${shell}')`], { env });
  }

  terminals.set(sessionId, proc);
  proc.stdout.on('data', (chunk: Buffer) => {
    mainWindow?.webContents.send('terminal:data', sessionId, chunk.toString('utf8'));
  });
  proc.stderr.on('data', (chunk: Buffer) => {
    mainWindow?.webContents.send('terminal:data', sessionId, chunk.toString('utf8'));
  });
  proc.on('exit', () => {
    terminals.delete(sessionId);
    mainWindow?.webContents.send('terminal:data', sessionId, '\r\n\x1b[90m[Process exited]\x1b[0m\r\n');
  });
  return { ok: true };
});

ipcMain.on('terminal:input', (_event, sessionId: string, data: string) => {
  terminals.get(sessionId)?.stdin.write(data);
});

ipcMain.on('terminal:kill', (_event, sessionId: string) => {
  const proc = terminals.get(sessionId);
  if (proc) {
    proc.kill();
    terminals.delete(sessionId);
  }
});

ipcMain.handle('lab:topology', async (_event, labId: string): Promise<IPCResult<LabTopology>> => {
  const safeId = labId.replace(/[^a-zA-Z0-9_-]/g, '');
  try {
    const topo = await agentClient.request<LabTopology>(`/v1/labs/topology?labId=${encodeURIComponent(safeId)}`);
    if (topo.containers && topo.containers.length > 0) {
      return { ok: true, data: topo };
    }
  } catch {
    // Fallback to direct docker inspect if container was started outside agent
  }
  try {
    const { stdout } = await execFileAsync('docker', [
      'ps', '--filter', `name=lab-${safeId}`, '--format', '{{.ID}}|{{.Names}}|{{.Image}}|{{.Status}}|{{.Ports}}',
    ]);
    const containers = stdout
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [id, name, image, state, ports] = line.split('|');
        return {
          id,
          name,
          role: name.includes('web') ? 'service' : name.includes('db') ? 'database' : 'target',
          image,
          state: state.toLowerCase().includes('up') ? 'running' : state,
          health: 'healthy',
          ipAddress: safeId === 'lab-006' ? (name.includes('web') ? '10.10.60.10' : name.includes('db') ? '10.10.60.20' : '10.10.60.5') : '172.17.0.x',
          publishedPorts: ports ? ports.split(', ') : [],
        };
      });
    return {
      ok: true,
      data: {
        labId: safeId,
        networkName: safeId === 'lab-006' ? 'labnet-lab-006' : 'bridge',
        subnet: safeId === 'lab-006' ? '10.10.60.0/24' : '172.17.0.0/16',
        containers,
      },
    };
  } catch (err) {
    return { ok: false, error: { code: 'TOPOLOGY_FAILED', message: String(err) } };
  }
});

ipcMain.handle('lab:stats', async (_event, labId: string): Promise<IPCResult<ContainerStats[]>> => {
  const safeId = labId.replace(/[^a-zA-Z0-9_-]/g, '');
  try {
    const { stdout: namesOut } = await execFileAsync('docker', ['ps', '--filter', `name=lab-${safeId}`, '--format', '{{.Names}}']);
    const names = namesOut.trim().split('\n').filter(Boolean);
    if (names.length === 0) return { ok: true, data: [] };
    const { stdout } = await execFileAsync('docker', [
      'stats', '--no-stream', '--format', '{{.Name}}|{{.CPUPerc}}|{{.MemUsage}}|{{.NetIO}}', ...names,
    ]);
    const stats = stdout
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [name, cpuPercent, memUsage, netIO] = line.split('|');
        return { name, cpuPercent, memUsage, netIO };
      });
    return { ok: true, data: stats };
  } catch (err) {
    return { ok: false, error: { code: 'STATS_FAILED', message: String(err) } };
  }
});

ipcMain.handle('lab:logs', async (_event, containerName: string): Promise<IPCResult<string>> => {
  const safeName = containerName.replace(/[^a-zA-Z0-9_-]/g, '');
  try {
    const { stdout, stderr } = await execFileAsync('docker', ['logs', '--tail', '100', safeName]);
    return { ok: true, data: stdout || stderr || '(no logs)' };
  } catch (err) {
    return { ok: false, error: { code: 'LOGS_FAILED', message: String(err) } };
  }
});

ipcMain.handle('lab:cleanupOrphans', async (): Promise<IPCResult<{ removed: number }>> => {
  try {
    const { stdout } = await execFileAsync('docker', ['ps', '-aq', '--filter', 'name=^lab-']);
    const ids = stdout.trim().split('\n').filter(Boolean);
    if (ids.length > 0) {
      await execFileAsync('docker', ['rm', '-f', ...ids]);
    }
    const { stdout: netsOut } = await execFileAsync('docker', ['network', 'ls', '-q', '--filter', 'name=^labnet-']);
    const netIds = netsOut.trim().split('\n').filter(Boolean);
    if (netIds.length > 0) {
      await execFileAsync('docker', ['network', 'rm', ...netIds]).catch(() => {});
    }
    return { ok: true, data: { removed: ids.length } };
  } catch (err) {
    return { ok: false, error: { code: 'CLEANUP_FAILED', message: String(err) } };
  }
});

ipcMain.handle('lab:clearWorkspace', async (_event, labId: string): Promise<IPCResult<void>> => {
  const safeId = labId.replace(/[^a-zA-Z0-9_-]/g, '');
  const workspaceDir = path.join(os.homedir(), 'LabPlatform', 'workspaces', safeId);
  fs.rmSync(workspaceDir, { recursive: true, force: true });
  return { ok: true };
});

app.whenReady().then(() => {
  agentClient.start();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  agentClient.stop();
  if (process.platform !== 'darwin') app.quit();
});

