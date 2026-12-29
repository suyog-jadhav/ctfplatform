package manifest

import "testing"

func TestValidateManifest(t *testing.T) {
	valid := &LabManifest{
		SchemaVersion: "1.0",
		Containers: []ContainerSpec{
			{
				Name:  "target",
				Image: "ghcr.io/lab-platform/privesc@sha256:abcdef123456",
				Resources: Resources{
					Memory: "512m",
					CPUs:   1.0,
				},
			},
		},
	}
	valid.Lab.ID = "linux-privesc-01"
	valid.Lab.Name = "Linux PrivEsc"
	valid.Lab.Version = "1.0.0"

	if err := Validate(valid); err != nil {
		t.Fatalf("expected valid manifest, got error: %v", err)
	}

	unpinned := *valid
	unpinned.Containers = []ContainerSpec{{
		Name:      "target",
		Image:     "ubuntu:latest",
		Resources: Resources{Memory: "512m", CPUs: 1.0},
	}}
	if err := Validate(&unpinned); err == nil {
		t.Fatal("expected error for unpinned image without @sha256:")
	}
}

