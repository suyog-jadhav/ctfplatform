//go:build windows

package platform

import (
	"net"
	"os"

	"github.com/Microsoft/go-winio"
)

type windowsProvider struct{}

// NewProvider returns the Windows platform provider.
func NewProvider() Provider {
	return &windowsProvider{}
}

func (p *windowsProvider) Name() string { return "windows" }

func (p *windowsProvider) DefaultShell() string {
	if comspec := os.Getenv("COMSPEC"); comspec != "" {
		return "powershell.exe"
	}
	return "powershell.exe"
}

func (p *windowsProvider) AgentSocketPath() string {
	return `\\.\pipe\lab-platform-agent`
}

func (p *windowsProvider) DockerSocketPath() string {
	return `\\.\pipe\docker_engine`
}

func (p *windowsProvider) Listen() (net.Listener, error) {
	return winio.ListenPipe(p.AgentSocketPath(), &winio.PipeConfig{
		SecurityDescriptor: "D:P(A;;GA;;;OW)",
		MessageMode:        false,
		InputBufferSize:    65536,
		OutputBufferSize:   65536,
	})
}

