export const SUPPORTED_SCHEMA_VERSION = '1.0' as const;

export interface ContainerResources {
  memory: string;
  cpus: number;
  pidsLimit?: number;
}

export interface PortMapping {
  container: number;
  host?: number;
  protocol?: 'tcp' | 'udp';
}

export interface LabContainerSpec {
  name: string;
  image: string;
  role?: 'attacker' | 'target' | 'service';
  access?: 'terminal' | 'service';
  ipv4_address?: string;
  ports?: PortMapping[];
  resources: ContainerResources;
}

export interface LabManifest {
  schema_version: typeof SUPPORTED_SCHEMA_VERSION;
  lab: {
    id: string;
    name: string;
    version: string;
    description: string;
  };
  runtime: {
    engine: 'docker';
    startup_timeout: number;
    session_timeout: number;
  };
  containers: LabContainerSpec[];
  network: {
    isolation: boolean;
    internet_access: boolean;
    subnet?: string;
  };
  validation: {
    type: 'cloud';
  };
}

export interface ManifestValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateLabManifest(input: unknown): ManifestValidationResult {
  const errors: string[] = [];
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['Manifest must be an object'] };
  }
  const m = input as Partial<LabManifest>;
  if (m.schema_version !== SUPPORTED_SCHEMA_VERSION) {
    errors.push(`Unsupported schema_version: ${String(m.schema_version)}`);
  }
  if (!m.lab?.id || !m.lab?.name || !m.lab?.version) {
    errors.push('Manifest lab.id, lab.name, and lab.version are required');
  }
  if (!Array.isArray(m.containers) || m.containers.length === 0) {
    errors.push('Manifest must define at least one container');
  } else {
    for (const c of m.containers) {
      if (!c.name || !c.image || !c.image.includes('@sha256:')) {
        errors.push(`Container "${c?.name ?? 'unknown'}" must specify an image pinned by @sha256: digest`);
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

