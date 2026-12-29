# Security Architecture & Principles

1. **No Docker Socket in Renderer**: The Electron renderer has zero access to Node.js, filesystem, or Docker.
2. **No Docker Socket in Lab Containers**: Never mount `/var/run/docker.sock` inside any lab container.
3. **Unprivileged Containers**: `Privileged: false`, `no-new-privileges:true`, `CapDrop: ["ALL"]`, non-root user preferred.
4. **Resource Limits**: CPU, memory, and PIDs limits enforced on every container.
5. **Network Isolation**: Each lab gets an isolated Docker network; internet access disabled by default.
6. **Digest Verification**: Images are verified against expected `sha256` digests before container creation.
7. **Authenticated Local Agent**: Local API uses OS-protected socket/pipe + per-session bearer token.
8. **Zero Client Trust for Validation**: Flag keys are never included in lab manifests; all validation happens server-side with rate limiting.
9. **VM/microVM Note**: Docker alone does not provide complete isolation against kernel-level or hostile workloads; future kernel/escape labs will require microVMs (e.g., Firecracker/QEMU).

