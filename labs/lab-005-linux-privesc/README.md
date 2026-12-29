# LAB-005: Linux Privilege Escalation

- **Access**: Terminal (`student` user)
- **Objective**: Escalate privileges using a misconfigured SUID binary to read `/root/flag.txt`.
- **Security**: Runs unprivileged with `CapDrop: ALL`, `no-new-privileges` disabled only if SUID is tested, no Docker socket.

