package manifest

import (
	"errors"
	"fmt"
	"strings"
)

const SupportedSchemaVersion = "1.0"

type Resources struct {
	Memory    string  `json:"memory"`
	CPUs      float64 `json:"cpus"`
	PIDsLimit int64   `json:"pids_limit,omitempty"`
}

type PortMapping struct {
	Container int    `json:"container"`
	Host      int    `json:"host,omitempty"`
	Protocol  string `json:"protocol,omitempty"`
}

type ContainerSpec struct {
	Name        string        `json:"name"`
	Image       string        `json:"image"`
	Role        string        `json:"role,omitempty"`
	Access      string        `json:"access,omitempty"`
	IPv4Address string        `json:"ipv4_address,omitempty"`
	Ports       []PortMapping `json:"ports,omitempty"`
	Resources   Resources     `json:"resources"`
}

type LabManifest struct {
	SchemaVersion string `json:"schema_version"`
	Lab           struct {
		ID          string `json:"id"`
		Name        string `json:"name"`
		Version     string `json:"version"`
		Description string `json:"description"`
	} `json:"lab"`
	Runtime struct {
		Engine         string `json:"engine"`
		StartupTimeout int    `json:"startup_timeout"`
		SessionTimeout int    `json:"session_timeout"`
	} `json:"runtime"`
	Containers []ContainerSpec `json:"containers"`
	Network    struct {
		Isolation      bool   `json:"isolation"`
		InternetAccess bool   `json:"internet_access"`
		Subnet         string `json:"subnet,omitempty"`
	} `json:"network"`
}

// Validate treats the manifest as untrusted input and enforces security invariants.
func Validate(m *LabManifest) error {
	if m == nil {
		return errors.New("manifest is nil")
	}
	if m.SchemaVersion != SupportedSchemaVersion {
		return fmt.Errorf("unsupported schema_version: %q", m.SchemaVersion)
	}
	if m.Lab.ID == "" || m.Lab.Name == "" || m.Lab.Version == "" {
		return errors.New("lab.id, lab.name, and lab.version are required")
	}
	if m.Runtime.Engine != "" && m.Runtime.Engine != "docker" {
		return fmt.Errorf("unsupported runtime.engine: %q", m.Runtime.Engine)
	}
	if len(m.Containers) == 0 {
		return errors.New("at least one container is required")
	}
	for _, c := range m.Containers {
		if c.Name == "" {
			return errors.New("container name is required")
		}
		if !strings.Contains(c.Image, "@sha256:") {
			return fmt.Errorf("container %q image must be pinned by @sha256: digest", c.Name)
		}
		if c.Resources.Memory == "" || c.Resources.CPUs <= 0 {
			return fmt.Errorf("container %q must specify memory and cpus resource limits", c.Name)
		}
	}
	return nil
}

