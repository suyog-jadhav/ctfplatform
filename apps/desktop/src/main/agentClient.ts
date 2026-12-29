import { spawn, type ChildProcess } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

export class AgentClient {
  private readonly token: string;
  private readonly socketPath: string;
  private proc: ChildProcess | null = null;

  constructor() {
    this.token = crypto.randomBytes(32).toString('hex');
    if (process.platform === 'win32') {
      this.socketPath = '\\\\.\\pipe\\lab-platform-agent';
    } else {
      const runtimeDir = process.env.XDG_RUNTIME_DIR || os.tmpdir();
      this.socketPath = path.join(runtimeDir, 'lab-platform-agent.sock');
    }
  }

  start(): void {
    if (this.proc) return;
    const devBinary = path.resolve(process.cwd(), '../../agent/bin/lab-platform-agent');
    const prodBinary = path.join(process.resourcesPath ?? '', 'lab-platform-agent');
    const binPath = fs.existsSync(devBinary) ? devBinary : fs.existsSync(prodBinary) ? prodBinary : null;
    if (!binPath) return;

    this.proc = spawn(binPath, [], {
      env: { ...process.env, LAB_AGENT_TOKEN: this.token },
      stdio: 'ignore',
    });
    this.proc.on('exit', () => {
      this.proc = null;
    });
  }

  stop(): void {
    if (this.proc) {
      this.proc.kill();
      this.proc = null;
    }
  }

  async request<T>(apiPath: string, method = 'GET', body?: unknown): Promise<T> {
    const payload = body ? JSON.stringify(body) : undefined;
    return new Promise((resolve, reject) => {
      const req = http.request(
        {
          socketPath: this.socketPath,
          path: apiPath,
          method,
          headers: {
            Authorization: `Bearer ${this.token}`,
            ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          },
          timeout: 3000,
        },
        (res) => {
          let raw = '';
          res.on('data', (chunk) => (raw += chunk));
          res.on('end', () => {
            if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
              try {
                resolve(JSON.parse(raw) as T);
              } catch {
                reject(new Error(`Invalid JSON from agent: ${raw}`));
              }
            } else {
              reject(new Error(`Agent ${apiPath} returned ${res.statusCode}: ${raw}`));
            }
          });
        }
      );
      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy(new Error('Agent request timed out'));
      });
      if (payload) req.write(payload);
      req.end();
    });
  }
}

