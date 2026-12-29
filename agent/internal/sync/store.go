package sync

import (
	"encoding/json"
	"os"
	"path/filepath"
	"sync"
	"time"

	"github.com/lab-platform/agent/internal/manifest"
)

type OfflineEvent struct {
	ID        string    `json:"id"`
	LabID     string    `json:"labId"`
	Type      string    `json:"type"`
	Payload   string    `json:"payload"`
	CreatedAt time.Time `json:"createdAt"`
	Synced    bool      `json:"synced"`
}

type Store struct {
	mu        sync.RWMutex
	dir       string
	manifests map[string]*manifest.LabManifest
	events    []OfflineEvent
}

func NewStore(dir string) (*Store, error) {
	if err := os.MkdirAll(dir, 0700); err != nil {
		return nil, err
	}
	s := &Store{
		dir:       dir,
		manifests: make(map[string]*manifest.LabManifest),
	}
	_ = s.load()
	return s, nil
}

func (s *Store) CacheManifest(m *manifest.LabManifest) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.manifests[m.Lab.ID] = m
	return s.saveLocked()
}

func (s *Store) GetManifest(labID string) (*manifest.LabManifest, bool) {
	s.mu.RLock()
	defer s.mu.RUnlock()
	m, ok := s.manifests[labID]
	return m, ok
}

func (s *Store) EnqueueEvent(ev OfflineEvent) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	for _, existing := range s.events {
		if existing.ID == ev.ID {
			return nil // idempotent
		}
	}
	if ev.CreatedAt.IsZero() {
		ev.CreatedAt = time.Now().UTC()
	}
	s.events = append(s.events, ev)
	return s.saveLocked()
}

func (s *Store) PendingEvents() []OfflineEvent {
	s.mu.RLock()
	defer s.mu.RUnlock()
	var out []OfflineEvent
	for _, e := range s.events {
		if !e.Synced {
			out = append(out, e)
		}
	}
	return out
}

func (s *Store) MarkSynced(id string) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	for i := range s.events {
		if s.events[i].ID == id {
			s.events[i].Synced = true
		}
	}
	return s.saveLocked()
}

func (s *Store) statePath() string {
	return filepath.Join(s.dir, "offline_state.json")
}

func (s *Store) saveLocked() error {
	data, err := json.MarshalIndent(struct {
		Manifests map[string]*manifest.LabManifest `json:"manifests"`
		Events    []OfflineEvent                   `json:"events"`
	}{
		Manifests: s.manifests,
		Events:    s.events,
	}, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(s.statePath(), data, 0600)
}

func (s *Store) load() error {
	data, err := os.ReadFile(s.statePath())
	if err != nil {
		return err
	}
	var state struct {
		Manifests map[string]*manifest.LabManifest `json:"manifests"`
		Events    []OfflineEvent                   `json:"events"`
	}
	if err := json.Unmarshal(data, &state); err != nil {
		return err
	}
	if state.Manifests != nil {
		s.manifests = state.Manifests
	}
	s.events = state.Events
	return nil
}

