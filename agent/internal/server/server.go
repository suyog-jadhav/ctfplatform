package server

import (
	"crypto/subtle"
	"encoding/json"
	"net/http"

	"github.com/lab-platform/agent/internal/docker"
	"github.com/lab-platform/agent/internal/lifecycle"
	"github.com/lab-platform/agent/internal/manifest"
	"github.com/lab-platform/agent/internal/platform"
	"github.com/lab-platform/agent/internal/sync"
)

type Server struct {
	token     string
	platform  platform.Provider
	docker    *docker.Client
	lifecycle *lifecycle.Manager
	syncStore *sync.Store
	mux       *http.ServeMux
}

func New(token string, p platform.Provider, d *docker.Client, l *lifecycle.Manager, st *sync.Store) *Server {
	s := &Server{
		token:     token,
		platform:  p,
		docker:    d,
		lifecycle: l,
		syncStore: st,
		mux:       http.NewServeMux(),
	}
	s.routes()
	return s
}

func (s *Server) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	auth := r.Header.Get("Authorization")
	expected := "Bearer " + s.token
	if subtle.ConstantTimeCompare([]byte(auth), []byte(expected)) != 1 {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}
	s.mux.ServeHTTP(w, r)
}

func (s *Server) routes() {
	s.mux.HandleFunc("/v1/health", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{
			"ok":     true,
			"status": "healthy",
		})
	})

	s.mux.HandleFunc("/v1/capabilities", func(w http.ResponseWriter, r *http.Request) {
		info, err := s.docker.Ping(r.Context())
		dockerOK := err == nil
		dockerVer := ""
		if info != nil {
			dockerVer = info.Version
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"os":              s.platform.Name(),
			"hostShell":       s.platform.DefaultShell(),
			"dockerAvailable": dockerOK,
			"dockerVersion":   dockerVer,
			"agentConnected":  true,
		})
	})

	s.mux.HandleFunc("/v1/labs/start", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}
		var m manifest.LabManifest
		if err := json.NewDecoder(r.Body).Decode(&m); err != nil {
			http.Error(w, "invalid json", http.StatusBadRequest)
			return
		}
		active, err := s.lifecycle.Start(r.Context(), &m)
		if err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
			return
		}
		writeJSON(w, http.StatusOK, active)
	})

	s.mux.HandleFunc("/v1/labs/stop", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}
		var body struct {
			LabID string `json:"labId"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil || body.LabID == "" {
			http.Error(w, "labId is required", http.StatusBadRequest)
			return
		}
		if err := s.lifecycle.Stop(r.Context(), body.LabID); err != nil {
			writeJSON(w, http.StatusBadRequest, map[string]string{"error": err.Error()})
			return
		}
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	})

	s.mux.HandleFunc("/v1/labs/list", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, s.lifecycle.List())
	})

	s.mux.HandleFunc("/v1/labs/remove", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}
		var body struct {
			LabID string `json:"labId"`
		}
		if err := json.NewDecoder(r.Body).Decode(&body); err != nil || body.LabID == "" {
			http.Error(w, "labId is required", http.StatusBadRequest)
			return
		}
		_ = s.lifecycle.Stop(r.Context(), body.LabID)
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	})

	s.mux.HandleFunc("/v1/sync/enqueue", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
			return
		}
		var ev sync.OfflineEvent
		if err := json.NewDecoder(r.Body).Decode(&ev); err != nil {
			http.Error(w, "invalid json", http.StatusBadRequest)
			return
		}
		if err := s.syncStore.EnqueueEvent(ev); err != nil {
			writeJSON(w, http.StatusInternalServerError, map[string]string{"error": err.Error()})
			return
		}
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	})

	s.mux.HandleFunc("/v1/sync/pending", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, s.syncStore.PendingEvents())
	})

	s.mux.HandleFunc("/v1/labs/topology", func(w http.ResponseWriter, r *http.Request) {
		labID := r.URL.Query().Get("labId")
		if labID == "" {
			http.Error(w, "labId is required", http.StatusBadRequest)
			return
		}
		var active *lifecycle.ActiveLab
		for _, l := range s.lifecycle.List() {
			if l.LabID == labID {
				active = l
				break
			}
		}
		if active == nil {
			writeJSON(w, http.StatusOK, map[string]any{
				"labId":       labID,
				"networkName": "",
				"subnet":      "",
				"containers":  []any{},
			})
			return
		}
		var containers []map[string]any
		for _, cid := range active.ContainerIDs {
			info, err := s.docker.InspectContainer(r.Context(), cid)
			if err != nil {
				continue
			}
			ip := ""
			for _, netCfg := range info.NetworkSettings.Networks {
				if netCfg.IPAddress != "" {
					ip = netCfg.IPAddress
					break
				}
			}
			var ports []string
			for portKey, bindings := range info.NetworkSettings.Ports {
				for _, b := range bindings {
					ports = append(ports, b.HostIp+":"+b.HostPort+"->"+portKey)
				}
			}
			health := "none"
			if info.State.Health != nil {
				health = info.State.Health.Status
			}
			containers = append(containers, map[string]any{
				"id":             info.ID[:12],
				"name":           info.Name,
				"role":           "container",
				"image":          info.Image,
				"state":          info.State.Status,
				"health":         health,
				"ipAddress":      ip,
				"publishedPorts": ports,
			})
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"labId":       labID,
			"networkName": "labnet-" + labID,
			"subnet":      "",
			"containers":  containers,
		})
	})
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

