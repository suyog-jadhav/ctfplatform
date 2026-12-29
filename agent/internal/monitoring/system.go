package monitoring

import (
	"runtime"
	"time"
)

type SystemStats struct {
	NumCPU       int       `json:"numCpu"`
	GoRoutines   int       `json:"goroutines"`
	MemAllocMB   uint64    `json:"memAllocMb"`
	CollectedAt  time.Time `json:"collectedAt"`
}

// Collect returns lightweight agent and host runtime metrics without heavy polling.
func Collect() SystemStats {
	var m runtime.MemStats
	runtime.ReadMemStats(&m)
	return SystemStats{
		NumCPU:      runtime.NumCPU(),
		GoRoutines:  runtime.NumGoroutine(),
		MemAllocMB:  m.Alloc / (1024 * 1024),
		CollectedAt: time.Now().UTC(),
	}
}

