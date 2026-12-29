package main

import (
	"crypto/rand"
	"encoding/hex"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"syscall"

	"github.com/lab-platform/agent/internal/docker"
	"github.com/lab-platform/agent/internal/lifecycle"
	"github.com/lab-platform/agent/internal/platform"
	"github.com/lab-platform/agent/internal/server"
	"github.com/lab-platform/agent/internal/sync"
)

func generateToken() (string, error) {
	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return hex.EncodeToString(b), nil
}

func main() {
	prov := platform.NewProvider()
	sockPath := prov.AgentSocketPath()
	_ = os.Remove(sockPath)

	token := os.Getenv("LAB_AGENT_TOKEN")
	if token == "" {
		var err error
		token, err = generateToken()
		if err != nil {
			log.Fatalf("failed to generate session token: %v", err)
		}
	}

	listener, err := prov.Listen()
	if err != nil {
		log.Fatalf("failed to listen on %s: %v", sockPath, err)
	}

	dockerClient := docker.NewClient(prov.DockerSocketPath())
	lifecycleMgr := lifecycle.NewManager(dockerClient)
	syncStore, err := sync.NewStore(filepath.Join(os.TempDir(), "lab-platform-state"))
	if err != nil {
		log.Fatalf("failed to init offline store: %v", err)
	}
	srv := server.New(token, prov, dockerClient, lifecycleMgr, syncStore)

	log.Printf("lab-platform-agent listening on %s (os=%s)", sockPath, prov.Name())

	go func() {
		if err := http.Serve(listener, srv); err != nil {
			log.Printf("http server stopped: %v", err)
		}
	}()

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, syscall.SIGINT, syscall.SIGTERM)
	<-sigCh
	_ = listener.Close()
	_ = os.Remove(sockPath)
	log.Println("lab-platform-agent shut down cleanly")
}

