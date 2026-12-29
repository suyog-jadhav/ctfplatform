package docker

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"time"
)

// Client communicates with the local Docker Engine API over a Unix socket.
type Client struct {
	httpClient *http.Client
}

// NewClient creates a Docker Engine API client targeting socketPath.
func NewClient(socketPath string) *Client {
	transport := &http.Transport{
		DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
			return (&net.Dialer{Timeout: 5 * time.Second}).DialContext(ctx, "unix", socketPath)
		},
	}
	return &Client{
		httpClient: &http.Client{Transport: transport, Timeout: 30 * time.Second},
	}
}

type VersionInfo struct {
	Version    string `json:"Version"`
	APIVersion string `json:"ApiVersion"`
}

// Ping checks whether the Docker daemon is reachable and returns its version.
func (c *Client) Ping(ctx context.Context) (*VersionInfo, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, "http://docker/version", nil)
	if err != nil {
		return nil, err
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("docker version returned status %d", resp.StatusCode)
	}
	var info VersionInfo
	if err := json.NewDecoder(resp.Body).Decode(&info); err != nil {
		return nil, err
	}
	return &info, nil
}

// CreateNetwork creates an isolated bridge network for a lab, optionally with a custom IPv4 subnet.
func (c *Client) CreateNetwork(ctx context.Context, name string, internal bool, subnet string) (string, error) {
	payload := map[string]any{
		"Name":     name,
		"Driver":   "bridge",
		"Internal": internal,
	}
	if subnet != "" {
		payload["IPAM"] = map[string]any{
			"Config": []map[string]string{{"Subnet": subnet}},
		}
	}
	body, _ := json.Marshal(payload)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, "http://docker/networks/create", bytes.NewReader(body))
	if err != nil {
		return "", err
	}
	req.Header.Set("Content-Type", "application/json")
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusCreated && resp.StatusCode != http.StatusOK {
		b, _ := io.ReadAll(resp.Body)
		return "", fmt.Errorf("create network failed (%d): %s", resp.StatusCode, string(b))
	}
	var res struct {
		ID string `json:"Id"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&res); err != nil {
		return "", err
	}
	return res.ID, nil
}

// RemoveNetwork deletes a Docker network by ID or name.
func (c *Client) RemoveNetwork(ctx context.Context, id string) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodDelete, "http://docker/networks/"+id, nil)
	if err != nil {
		return err
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	return nil
}

// ImageExists checks if an image is present locally.
func (c *Client) ImageExists(ctx context.Context, image string) (bool, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, "http://docker/images/"+image+"/json", nil)
	if err != nil {
		return false, err
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return false, err
	}
	defer resp.Body.Close()
	return resp.StatusCode == http.StatusOK, nil
}

// PullImage pulls an image from the registry via Docker Engine API.
func (c *Client) PullImage(ctx context.Context, image string) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, "http://docker/images/create?fromImage="+image, nil)
	if err != nil {
		return err
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		b, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("image pull failed (%d): %s", resp.StatusCode, string(b))
	}
	_, _ = io.Copy(io.Discard, resp.Body)
	return nil
}

type PortBinding struct {
	ContainerPort int
	HostPort      int
	Protocol      string
}

type ContainerOptions struct {
	Name        string
	Image       string
	Cmd         []string
	NetworkID   string
	IPv4Address string
	Ports       []PortBinding
	MemoryBytes int64
	NanoCPUs    int64
	PIDsLimit   int64
}

// CreateAndStartContainer creates a hardened, resource-limited container and starts it.
func (c *Client) CreateAndStartContainer(ctx context.Context, opts ContainerOptions) (string, error) {
	portBindings := map[string]any{}
	exposedPorts := map[string]any{}
	for _, p := range opts.Ports {
		proto := p.Protocol
		if proto == "" {
			proto = "tcp"
		}
		key := fmt.Sprintf("%d/%s", p.ContainerPort, proto)
		exposedPorts[key] = struct{}{}
		hostPort := ""
		if p.HostPort > 0 {
			hostPort = fmt.Sprintf("%d", p.HostPort)
		}
		portBindings[key] = []map[string]string{{"HostIp": "127.0.0.1", "HostPort": hostPort}}
	}

	payload := map[string]any{
		"Image":        opts.Image,
		"Cmd":          opts.Cmd,
		"ExposedPorts": exposedPorts,
		"HostConfig": map[string]any{
			"CapDrop":      []string{"ALL"},
			"SecurityOpt":  []string{"no-new-privileges:true"},
			"Memory":       opts.MemoryBytes,
			"NanoCpus":     opts.NanoCPUs,
			"PidsLimit":    opts.PIDsLimit,
			"NetworkMode":  opts.NetworkID,
			"PortBindings": portBindings,
		},
	}
	if opts.IPv4Address != "" && opts.NetworkID != "" {
		payload["NetworkingConfig"] = map[string]any{
			"EndpointsConfig": map[string]any{
				opts.NetworkID: map[string]any{
					"IPAMConfig": map[string]string{"IPv4Address": opts.IPv4Address},
				},
			},
		}
	}
	body, _ := json.Marshal(payload)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, "http://docker/containers/create?name="+opts.Name, bytes.NewReader(body))
	if err != nil {
		return "", err
	}
	req.Header.Set("Content-Type", "application/json")
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusCreated {
		b, _ := io.ReadAll(resp.Body)
		return "", fmt.Errorf("create container failed (%d): %s", resp.StatusCode, string(b))
	}
	var res struct {
		ID string `json:"Id"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&res); err != nil {
		return "", err
	}

	startReq, err := http.NewRequestWithContext(ctx, http.MethodPost, "http://docker/containers/"+res.ID+"/start", nil)
	if err != nil {
		return "", err
	}
	startResp, err := c.httpClient.Do(startReq)
	if err != nil {
		_ = c.RemoveContainer(ctx, res.ID)
		return "", err
	}
	defer startResp.Body.Close()
	if startResp.StatusCode != http.StatusNoContent && startResp.StatusCode != http.StatusOK {
		_ = c.RemoveContainer(ctx, res.ID)
		return "", fmt.Errorf("start container failed (%d)", startResp.StatusCode)
	}
	return res.ID, nil
}

// RemoveContainer force-removes a container by ID or name.
func (c *Client) RemoveContainer(ctx context.Context, id string) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodDelete, "http://docker/containers/"+id+"?force=true", nil)
	if err != nil {
		return err
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	return nil
}

type ContainerInspect struct {
	ID    string `json:"Id"`
	Name  string `json:"Name"`
	Image string `json:"Image"`
	State struct {
		Status  string `json:"Status"`
		Running bool   `json:"Running"`
		Health  *struct {
			Status string `json:"Status"`
		} `json:"Health,omitempty"`
	} `json:"State"`
	NetworkSettings struct {
		Ports    map[string][]struct {
			HostIp   string `json:"HostIp"`
			HostPort string `json:"HostPort"`
		} `json:"Ports"`
		Networks map[string]struct {
			IPAddress string `json:"IPAddress"`
			NetworkID string `json:"NetworkID"`
		} `json:"Networks"`
	} `json:"NetworkSettings"`
}

// InspectContainer retrieves runtime container details from Docker Engine API.
func (c *Client) InspectContainer(ctx context.Context, idOrName string) (*ContainerInspect, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, "http://docker/containers/"+idOrName+"/json", nil)
	if err != nil {
		return nil, err
	}
	resp, err := c.httpClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("inspect container %s returned %d", idOrName, resp.StatusCode)
	}
	var out ContainerInspect
	if err := json.NewDecoder(resp.Body).Decode(&out); err != nil {
		return nil, err
	}
	return &out, nil
}

