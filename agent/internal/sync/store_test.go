package sync

import (
	"testing"

	"github.com/lab-platform/agent/internal/manifest"
)

func TestOfflineStore(t *testing.T) {
	dir := t.TempDir()
	store, err := NewStore(dir)
	if err != nil {
		t.Fatalf("NewStore failed: %v", err)
	}

	m := &manifest.LabManifest{SchemaVersion: "1.0"}
	m.Lab.ID = "lab-01"
	m.Lab.Name = "Test Lab"
	m.Lab.Version = "1.0.0"

	if err := store.CacheManifest(m); err != nil {
		t.Fatalf("CacheManifest failed: %v", err)
	}
	if _, ok := store.GetManifest("lab-01"); !ok {
		t.Fatal("expected cached manifest")
	}

	ev := OfflineEvent{ID: "evt-1", LabID: "lab-01", Type: "flag_attempt", Payload: "FLAG{test}"}
	_ = store.EnqueueEvent(ev)
	_ = store.EnqueueEvent(ev) // duplicate should be ignored

	if got := len(store.PendingEvents()); got != 1 {
		t.Fatalf("expected 1 pending event, got %d", got)
	}
	_ = store.MarkSynced("evt-1")
	if got := len(store.PendingEvents()); got != 0 {
		t.Fatalf("expected 0 pending events after sync, got %d", got)
	}
}

