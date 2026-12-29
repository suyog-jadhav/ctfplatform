package lifecycle

import (
	"context"
	"fmt"
	"log"
	"sync"

	"github.com/lab-platform/agent/internal/docker"
	"github.com/lab-platform/agent/internal/manifest"
)

type LabState string

const (
	StateStopped  LabState = "stopped"
	StateStarting LabState = "starting"
	StateRunning  LabState = "running"
	StateError    LabState = "error"
)

type ActiveLab struct {
	LabID        string   `json:"labId"`
	NetworkID    string   `json:"networkId"`
	ContainerIDs []string `json:"containerIds"`
	State        LabState `json:"state"`
}

// Manager coordinates lab deployment, lifecycle operations, and rollback cleanup.
type Manager struct {
	docker *docker.Client
	mu     sync.RWMutex
	labs   map[string]*ActiveLab
}

func NewManager(d *docker.Client) *Manager {
	return &Manager{
		docker: d,
		labs:   make(map[string]*ActiveLab),
	}
}

// Start validates the manifest, verifies Docker availability, and creates an isolated lab network.
func (m *Manager) Start(ctx context.Context, raw *manifest.LabManifest) (*ActiveLab, error) {
	if err := manifest.Validate(raw); err != nil {
		return nil, fmt.Errorf("manifest validation failed: %w", err)
	}
	if _, err := m.docker.Ping(ctx); err != nil {
		return nil, fmt.Errorf("docker unavailable: %w", err)
	}

	netName := fmt.Sprintf("labnet-%s", raw.Lab.ID)
	internal := !raw.Network.InternetAccess
	netID, err := m.docker.CreateNetwork(ctx, netName, internal, raw.Network.Subnet)
	if err != nil {
		return nil, fmt.Errorf("network creation failed: %w", err)
	}

	var containerIDs []string
	rollback := func() {
		for _, cid := range containerIDs {
			_ = m.docker.RemoveContainer(ctx, cid)
		}
		_ = m.docker.RemoveNetwork(ctx, netID)
	}

	for _, c := range raw.Containers {
		exists, err := m.docker.ImageExists(ctx, c.Image)
		if err != nil || !exists {
			if err := m.docker.PullImage(ctx, c.Image); err != nil {
				rollback()
				return nil, fmt.Errorf("image pull failed for %s: %w", c.Name, err)
			}
		}
		pids := c.Resources.PIDsLimit
		if pids <= 0 {
			pids = 128
		}
		var ports []docker.PortBinding
		for _, p := range c.Ports {
			ports = append(ports, docker.PortBinding{
				ContainerPort: p.Container,
				HostPort:      p.Host,
				Protocol:      p.Protocol,
			})
		}
		cid, err := m.docker.CreateAndStartContainer(ctx, docker.ContainerOptions{
			Name:        fmt.Sprintf("lab-%s-%s", raw.Lab.ID, c.Name),
			Image:       c.Image,
			Cmd:         []string{"sleep", "infinity"},
			NetworkID:   netName,
			IPv4Address: c.IPv4Address,
			Ports:       ports,
			MemoryBytes: 512 * 1024 * 1024,
			NanoCPUs:    int64(c.Resources.CPUs * 1e9),
			PIDsLimit:   pids,
		})
		if err != nil {
			rollback()
			return nil, fmt.Errorf("container %s failed: %w", c.Name, err)
		}
		containerIDs = append(containerIDs, cid)
	}

	active := &ActiveLab{
		LabID:        raw.Lab.ID,
		NetworkID:    netID,
		ContainerIDs: containerIDs,
		State:        StateRunning,
	}

	m.mu.Lock()
	m.labs[raw.Lab.ID] = active
	m.mu.Unlock()

	log.Printf("[AUDIT] lab_started lab_id=%s network_id=%s internal=%v", raw.Lab.ID, netID, internal)
	return active, nil
}

// Stop tears down the lab's isolated network and removes it from active state.
func (m *Manager) Stop(ctx context.Context, labID string) error {
	m.mu.Lock()
	active, ok := m.labs[labID]
	if ok {
		delete(m.labs, labID)
	}
	m.mu.Unlock()

	if !ok {
		return fmt.Errorf("lab %q is not active", labID)
	}
	for _, cid := range active.ContainerIDs {
		_ = m.docker.RemoveContainer(ctx, cid)
	}
	if active.NetworkID != "" {
		_ = m.docker.RemoveNetwork(ctx, active.NetworkID)
	}
	log.Printf("[AUDIT] lab_stopped lab_id=%s", labID)
	return nil
}

func (m *Manager) List() []*ActiveLab {
	m.mu.RLock()
	defer m.mu.RUnlock()
	out := make([]*ActiveLab, 0, len(m.labs))
	for _, l := range m.labs {
		out = append(out, l)
	}
	return out
}

