package platform

import "net"

// Capabilities describes host OS capabilities detected by the local agent.
type Capabilities struct {
	OS        string `json:"os"`
	HostShell string `json:"hostShell"`
	Socket    string `json:"socket"`
}

// Provider abstracts OS-specific behavior behind a common interface.
type Provider interface {
	Name() string
	DefaultShell() string
	AgentSocketPath() string
	DockerSocketPath() string
	Listen() (net.Listener, error)
}

