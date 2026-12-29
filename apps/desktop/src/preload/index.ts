import { contextBridge, ipcRenderer } from 'electron';
import type { DesktopAPI } from '@lab-platform/shared-types';

const api: DesktopAPI = {
  getCapabilities: () => ipcRenderer.invoke('system:getCapabilities'),
  getAuthSession: () => ipcRenderer.invoke('auth:getSession'),
  loginLocalDev: (email: string) => ipcRenderer.invoke('auth:loginLocalDev', email),
  logout: () => ipcRenderer.invoke('auth:logout'),
  listLabs: () => ipcRenderer.invoke('labs:list'),
  startLab: (labId: string) => ipcRenderer.invoke('lab:start', labId),
  stopLab: (labId: string) => ipcRenderer.invoke('lab:stop', labId),
  removeLab: (labId: string) => ipcRenderer.invoke('lab:remove', labId),
  getLabTopology: (labId: string) => ipcRenderer.invoke('lab:topology', labId),
  getContainerStats: (labId: string) => ipcRenderer.invoke('lab:stats', labId),
  getContainerLogs: (containerName: string) => ipcRenderer.invoke('lab:logs', containerName),
  cleanupOrphans: () => ipcRenderer.invoke('lab:cleanupOrphans'),
  clearWorkspace: (labId: string) => ipcRenderer.invoke('lab:clearWorkspace', labId),
  validateFlag: (labId: string, flag: string) => ipcRenderer.invoke('lab:validateFlag', labId, flag),
  spawnTerminal: (sessionId: string, mode: 'host' | 'lab', labId?: string) =>
    ipcRenderer.invoke('terminal:spawn', sessionId, mode, labId),
  sendTerminalInput: (sessionId: string, data: string) =>
    ipcRenderer.send('terminal:input', sessionId, data),
  killTerminal: (sessionId: string) => ipcRenderer.send('terminal:kill', sessionId),
  onTerminalData: (cb: (sessionId: string, data: string) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, sessionId: string, data: string) => cb(sessionId, data);
    ipcRenderer.on('terminal:data', listener);
    return () => ipcRenderer.removeListener('terminal:data', listener);
  },
};

contextBridge.exposeInMainWorld('desktopAPI', api);

