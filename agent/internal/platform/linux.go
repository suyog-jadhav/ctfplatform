//go:build linux

package platform

import (
	"net"
	"os"
	"path/filepath"
)

type linuxProvider struct{}

// NewProvider returns the Linux platform provider.
func NewProvider() Provider {
	return &linuxProvider{}
}

func (p *linuxProvider) Name() string { return "linux" }

func (p *linuxProvider) DefaultShell() string {
	if sh := os.Getenv("SHELL"); sh != "" {
		return sh
	}
	return "/bin/bash"
}

func (p *linuxProvider) AgentSocketPath() string {
	if dir := os.Getenv("XDG_RUNTIME_DIR"); dir != "" {
		return filepath.Join(dir, "lab-platform-agent.sock")
	}
	return filepath.Join(os.TempDir(), "lab-platform-agent.sock")
}

func (p *linuxProvider) DockerSocketPath() string {
	return "/var/run/docker.sock"
}

func (p *linuxProvider) Listen() (net.Listener, error) {
	sockPath := p.AgentSocketPath()
	_ = os.Remove(sockPath)
	l, err := net.Listen("unix", sockPath)
	if err != nil {
		return nil, err
	}
	_ = os.Chmod(sockPath, 0600)
	return l, nil
}

