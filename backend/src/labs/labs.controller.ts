import { Controller, Get, NotFoundException, Param } from '@nestjs/common';

const SAMPLE_LABS = [
  {
    id: 'linux-privesc-01',
    name: 'Linux Privilege Escalation',
    description: 'Introduction to Linux privilege escalation.',
    difficulty: 'beginner',
    category: 'Linux Security',
    estimatedMinutes: 30,
    version: '1.0.0',
    manifest: {
      schema_version: '1.0',
      lab: {
        id: 'linux-privesc-01',
        name: 'Linux Privilege Escalation',
        version: '1.0.0',
        description: 'Introduction to Linux privilege escalation.',
      },
      runtime: { engine: 'docker', startup_timeout: 120, session_timeout: 3600 },
      containers: [
        {
          name: 'target',
          image: 'ghcr.io/lab-platform/linux-privesc@sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          resources: { memory: '512m', cpus: 1.0, pids_limit: 128 },
        },
      ],
      network: { isolation: true, internet_access: false },
      validation: { type: 'cloud' },
    },
  },
  {
    id: 'lab-001',
    name: 'Hello Container',
    description: 'Single Ubuntu-based container for basic Linux exercises.',
    difficulty: 'beginner',
    category: 'Linux Fundamentals',
    estimatedMinutes: 15,
    version: '1.0.0',
    manifest: { schema_version: '1.0', lab: { id: 'lab-001', name: 'Hello Container', version: '1.0.0', description: 'Single Ubuntu-based container.' }, runtime: { engine: 'docker', startup_timeout: 60, session_timeout: 1800 }, containers: [{ name: 'target', image: 'lab-platform/lab-001@sha256:placeholder', role: 'target', access: 'terminal', resources: { memory: '256m', cpus: 0.5, pids_limit: 64 } }], network: { isolation: true, internet_access: false }, validation: { type: 'cloud' } },
  },
  {
    id: 'lab-002',
    name: 'Kali Attack Station',
    description: 'Custom Kali Linux container with persistent /workspace.',
    difficulty: 'beginner',
    category: 'Attack Environments',
    estimatedMinutes: 30,
    version: '1.0.0',
    manifest: { schema_version: '1.0', lab: { id: 'lab-002', name: 'Kali Attack Station', version: '1.0.0', description: 'Custom Kali Linux container.' }, runtime: { engine: 'docker', startup_timeout: 120, session_timeout: 3600 }, containers: [{ name: 'kali', image: 'lab-platform/lab-002-kali@sha256:placeholder', role: 'attacker', access: 'terminal', resources: { memory: '1024m', cpus: 1.0, pids_limit: 128 } }], network: { isolation: true, internet_access: false }, validation: { type: 'cloud' } },
  },
  {
    id: 'lab-003',
    name: 'Web Exploitation (Juice Shop)',
    description: 'Service-only OWASP Juice Shop target on a dynamic localhost port.',
    difficulty: 'intermediate',
    category: 'Web Security',
    estimatedMinutes: 45,
    version: '1.0.0',
    manifest: { schema_version: '1.0', lab: { id: 'lab-003', name: 'Web Exploitation (Juice Shop)', version: '1.0.0', description: 'Service-only OWASP Juice Shop.' }, runtime: { engine: 'docker', startup_timeout: 120, session_timeout: 3600 }, containers: [{ name: 'juiceshop', image: 'bkimminich/juice-shop@sha256:placeholder', role: 'service', access: 'service', ports: [{ container: 3000, protocol: 'tcp' }], resources: { memory: '1024m', cpus: 1.0, pids_limit: 128 } }], network: { isolation: true, internet_access: false }, validation: { type: 'cloud' } },
  },
  {
    id: 'lab-004',
    name: 'Internal Network',
    description: 'Multi-container isolated network (10.10.40.0/24) with Kali, web, and db.',
    difficulty: 'intermediate',
    category: 'Network Security',
    estimatedMinutes: 60,
    version: '1.0.0',
    manifest: { schema_version: '1.0', lab: { id: 'lab-004', name: 'Internal Network', version: '1.0.0', description: 'Isolated 10.10.40.0/24 network.' }, runtime: { engine: 'docker', startup_timeout: 120, session_timeout: 3600 }, containers: [{ name: 'kali', image: 'lab-platform/lab-002-kali@sha256:placeholder', role: 'attacker', access: 'terminal', ipv4_address: '10.10.40.5', resources: { memory: '1024m', cpus: 1.0, pids_limit: 128 } }, { name: 'web', image: 'nginx:1.27-alpine@sha256:placeholder', role: 'service', access: 'service', ipv4_address: '10.10.40.10', ports: [{ container: 80, protocol: 'tcp' }], resources: { memory: '256m', cpus: 0.5, pids_limit: 64 } }, { name: 'db', image: 'postgres:16-alpine@sha256:placeholder', role: 'target', access: 'service', ipv4_address: '10.10.40.20', resources: { memory: '512m', cpus: 0.5, pids_limit: 64 } }], network: { isolation: true, internet_access: false, subnet: '10.10.40.0/24' }, validation: { type: 'cloud' } },
  },
  {
    id: 'lab-005',
    name: 'Linux Privilege Escalation',
    description: 'Controlled privilege escalation exercise starting as student.',
    difficulty: 'intermediate',
    category: 'Linux Security',
    estimatedMinutes: 45,
    version: '1.0.0',
    manifest: { schema_version: '1.0', lab: { id: 'lab-005', name: 'Linux Privilege Escalation', version: '1.0.0', description: 'Controlled privilege escalation.' }, runtime: { engine: 'docker', startup_timeout: 60, session_timeout: 1800 }, containers: [{ name: 'target', image: 'lab-platform/lab-005-privesc@sha256:placeholder', role: 'target', access: 'terminal', resources: { memory: '256m', cpus: 0.5, pids_limit: 64 } }], network: { isolation: true, internet_access: false }, validation: { type: 'cloud' } },
  },
  {
    id: 'lab-006',
    name: 'Multi-Service CTF',
    description: 'Hybrid CTF environment with Kali, vulnerable web, and internal db.',
    difficulty: 'advanced',
    category: 'CTF',
    estimatedMinutes: 90,
    version: '1.0.0',
    manifest: { schema_version: '1.0', lab: { id: 'lab-006', name: 'Multi-Service CTF', version: '1.0.0', description: 'Hybrid CTF environment.' }, runtime: { engine: 'docker', startup_timeout: 120, session_timeout: 3600 }, containers: [{ name: 'kali', image: 'lab-platform/lab-002-kali@sha256:placeholder', role: 'attacker', access: 'terminal', ipv4_address: '10.10.60.5', resources: { memory: '1024m', cpus: 1.0, pids_limit: 128 } }, { name: 'web', image: 'bkimminich/juice-shop@sha256:placeholder', role: 'service', access: 'service', ipv4_address: '10.10.60.10', ports: [{ container: 3000, protocol: 'tcp' }], resources: { memory: '1024m', cpus: 1.0, pids_limit: 128 } }, { name: 'db', image: 'postgres:16-alpine@sha256:placeholder', role: 'service', access: 'service', ipv4_address: '10.10.60.20', resources: { memory: '512m', cpus: 0.5, pids_limit: 64 } }], network: { isolation: true, internet_access: false, subnet: '10.10.60.0/24' }, validation: { type: 'cloud' } },
  },
  {
    id: 'lab-007',
    name: 'SmartHome Boot2Root',
    description: 'Enterprise smart-home device management gateway (Web + Linux PrivEsc Boot2Root).',
    difficulty: 'intermediate',
    category: 'Boot2Root',
    estimatedMinutes: 60,
    version: '1.0.0',
    manifest: { schema_version: '1.0', lab: { id: 'lab-007', name: 'SmartHome Boot2Root', version: '1.0.0', description: 'SmartHome Boot2Root.' }, runtime: { engine: 'docker', startup_timeout: 120, session_timeout: 3600 }, containers: [{ name: 'target', image: 'lab-platform/smarthome-boot2root@sha256:placeholder', role: 'target', access: 'service', ipv4_address: '10.10.10.100', ports: [{ container: 5000, protocol: 'tcp' }, { container: 22, protocol: 'tcp' }], resources: { memory: '512m', cpus: 1.0, pids_limit: 128 } }], network: { isolation: true, internet_access: false, subnet: '10.10.10.0/24' }, validation: { type: 'cloud' } },
  },
];

@Controller('labs')
export class LabsController {
  @Get()
  list() {
    return SAMPLE_LABS.map(({ manifest: _m, ...summary }) => summary);
  }

  @Get(':id/manifest')
  getManifest(@Param('id') id: string) {
    const lab = SAMPLE_LABS.find((l) => l.id === id);
    if (!lab) throw new NotFoundException('Lab not found');
    return lab.manifest;
  }
}

