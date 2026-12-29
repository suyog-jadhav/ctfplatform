import { Injectable, OnModuleInit } from '@nestjs/common';
import { DatabaseService } from '../common/database.service';

const SEED_LABS = [
  { id: 'lab-001', name: 'Hello Container', description: 'Single Ubuntu-based container for basic Linux exercises.', difficulty: 'beginner', category: 'Linux Fundamentals', estimatedMinutes: 15, version: '1.0.0', flag: 'FLAG{hello_container_001}', manifest: { schema_version: '1.0', lab: { id: 'lab-001', name: 'Hello Container', version: '1.0.0', description: 'Single Ubuntu-based container.' }, runtime: { engine: 'docker', startup_timeout: 60, session_timeout: 1800 }, containers: [{ name: 'target', image: 'lab-platform/lab-001@sha256:placeholder', role: 'target', access: 'terminal', resources: { memory: '256m', cpus: 0.5, pids_limit: 64 } }], network: { isolation: true, internet_access: false }, validation: { type: 'cloud' } } },
  { id: 'lab-002', name: 'Kali Attack Station', description: 'Custom Kali Linux container with persistent /workspace.', difficulty: 'beginner', category: 'Attack Environments', estimatedMinutes: 30, version: '1.0.0', flag: 'FLAG{kali_station_002}', manifest: { schema_version: '1.0', lab: { id: 'lab-002', name: 'Kali Attack Station', version: '1.0.0', description: 'Custom Kali Linux container.' }, runtime: { engine: 'docker', startup_timeout: 120, session_timeout: 3600 }, containers: [{ name: 'kali', image: 'lab-platform/lab-002-kali@sha256:placeholder', role: 'attacker', access: 'terminal', resources: { memory: '1024m', cpus: 1.0, pids_limit: 128 } }], network: { isolation: true, internet_access: false }, validation: { type: 'cloud' } } },
  { id: 'lab-003', name: 'Web Exploitation (Juice Shop)', description: 'Service-only OWASP Juice Shop target on a dynamic localhost port.', difficulty: 'intermediate', category: 'Web Security', estimatedMinutes: 45, version: '1.0.0', flag: 'FLAG{web_exploitation_003}', manifest: { schema_version: '1.0', lab: { id: 'lab-003', name: 'Web Exploitation (Juice Shop)', version: '1.0.0', description: 'Service-only OWASP Juice Shop.' }, runtime: { engine: 'docker', startup_timeout: 120, session_timeout: 3600 }, containers: [{ name: 'juiceshop', image: 'bkimminich/juice-shop@sha256:placeholder', role: 'service', access: 'service', ports: [{ container: 3000, protocol: 'tcp' }], resources: { memory: '1024m', cpus: 1.0, pids_limit: 128 } }], network: { isolation: true, internet_access: false }, validation: { type: 'cloud' } } },
  { id: 'lab-004', name: 'Internal Network', description: 'Multi-container isolated network (10.10.40.0/24) with Kali, web, and db.', difficulty: 'intermediate', category: 'Network Security', estimatedMinutes: 60, version: '1.0.0', flag: 'FLAG{internal_network_004}', manifest: { schema_version: '1.0', lab: { id: 'lab-004', name: 'Internal Network', version: '1.0.0', description: 'Isolated 10.10.40.0/24 network.' }, runtime: { engine: 'docker', startup_timeout: 120, session_timeout: 3600 }, containers: [{ name: 'kali', image: 'lab-platform/lab-002-kali@sha256:placeholder', role: 'attacker', access: 'terminal', ipv4_address: '10.10.40.5', resources: { memory: '1024m', cpus: 1.0, pids_limit: 128 } }], network: { isolation: true, internet_access: false, subnet: '10.10.40.0/24' }, validation: { type: 'cloud' } } },
  { id: 'lab-005', name: 'Linux Privilege Escalation', description: 'Controlled privilege escalation exercise starting as student.', difficulty: 'intermediate', category: 'Linux Security', estimatedMinutes: 45, version: '1.0.0', flag: 'FLAG{linux_privesc_005}', manifest: { schema_version: '1.0', lab: { id: 'lab-005', name: 'Linux Privilege Escalation', version: '1.0.0', description: 'Controlled privilege escalation.' }, runtime: { engine: 'docker', startup_timeout: 60, session_timeout: 1800 }, containers: [{ name: 'target', image: 'lab-platform/lab-005-privesc@sha256:placeholder', role: 'target', access: 'terminal', resources: { memory: '256m', cpus: 0.5, pids_limit: 64 } }], network: { isolation: true, internet_access: false }, validation: { type: 'cloud' } } },
  { id: 'lab-006', name: 'Multi-Service CTF', description: 'Hybrid CTF environment with Kali, vulnerable web, and internal db.', difficulty: 'advanced', category: 'CTF', estimatedMinutes: 90, version: '1.0.0', flag: 'FLAG{multi_service_ctf_006}', manifest: { schema_version: '1.0', lab: { id: 'lab-006', name: 'Multi-Service CTF', version: '1.0.0', description: 'Hybrid CTF environment.' }, runtime: { engine: 'docker', startup_timeout: 120, session_timeout: 3600 }, containers: [{ name: 'kali', image: 'lab-platform/lab-002-kali@sha256:placeholder', role: 'attacker', access: 'terminal', ipv4_address: '10.10.60.5', resources: { memory: '1024m', cpus: 1.0, pids_limit: 128 } }], network: { isolation: true, internet_access: false, subnet: '10.10.60.0/24' }, validation: { type: 'cloud' } } },
  { id: 'lab-007', name: 'SmartHome Boot2Root', description: 'Enterprise smart-home device management gateway (Web + Linux PrivEsc Boot2Root).', difficulty: 'intermediate', category: 'Boot2Root', estimatedMinutes: 60, version: '1.0.0', flag: 'ThunderCipher{root_verified}', manifest: { schema_version: '1.0', lab: { id: 'lab-007', name: 'SmartHome Boot2Root', version: '1.0.0', description: 'SmartHome Boot2Root.' }, runtime: { engine: 'docker', startup_timeout: 120, session_timeout: 3600 }, containers: [{ name: 'target', image: 'lab-platform/smarthome-boot2root@sha256:placeholder', role: 'target', access: 'service', ipv4_address: '10.10.10.100', ports: [{ container: 5000, protocol: 'tcp' }, { container: 22, protocol: 'tcp' }], resources: { memory: '512m', cpus: 1.0, pids_limit: 128 } }], network: { isolation: true, internet_access: false, subnet: '10.10.10.0/24' }, validation: { type: 'cloud' } } },
];

@Injectable()
export class LabsService implements OnModuleInit {
  constructor(private readonly db: DatabaseService) {}

  async onModuleInit(): Promise<void> {
    try {
      for (const l of SEED_LABS) {
        await this.db.query(
          `INSERT INTO labs (id, name, description, difficulty, category, estimated_minutes, version, manifest, expected_flag)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)
           ON CONFLICT (id) DO NOTHING`,
          [l.id, l.name, l.description, l.difficulty, l.category, l.estimatedMinutes, l.version, JSON.stringify(l.manifest), l.flag]
        );
      }
    } catch {
      // Allow startup even if PostgreSQL is temporarily unreachable
    }
  }

  async list() {
    return this.db.query(
      `SELECT id, name, description, difficulty, category, estimated_minutes AS "estimatedMinutes", version FROM labs ORDER BY id`
    );
  }

  async getManifest(id: string) {
    const rows = await this.db.query<{ manifest: unknown }>(`SELECT manifest FROM labs WHERE id = $1`, [id]);
    return rows[0]?.manifest ?? null;
  }

  async getExpectedFlag(id: string): Promise<string | null> {
    const rows = await this.db.query<{ expected_flag: string }>(`SELECT expected_flag FROM labs WHERE id = $1`, [id]);
    return rows[0]?.expected_flag ?? null;
  }
}

