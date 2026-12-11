// Package arenaranking caches the public Arena text leaderboard.
package arenaranking

import (
	"context"
	"fmt"
	"io"
	"math"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"sync"
	"time"

	"github.com/QuantumNous/new-api/common"
)

const SourceURL = "https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset"
const endpoint = "https://datasets-server.huggingface.co/filter"
const refreshInterval = time.Hour
const maxPayload = 1 << 20
const maxRankingModels = 100
const rankingScope = "text_style_control:overall:all-providers:v2"

type Model struct {
	Name         string  `json:"model_name"`
	Organization string  `json:"organization"`
	Rating       float64 `json:"rating"`
}
type Snapshot struct {
	Scope       string    `json:"scope"`
	Models      []Model   `json:"models"`
	PublishedAt string    `json:"published_at"`
	FetchedAt   time.Time `json:"fetched_at"`
	CheckedAt   time.Time `json:"checked_at"`
	Stale       bool      `json:"stale"`
}
type sourceRow struct {
	Model
	Category    string `json:"category"`
	PublishedAt string `json:"leaderboard_publish_date"`
}
type sourceResponse struct {
	Rows []struct {
		Row            sourceRow `json:"row"`
		TruncatedCells []string  `json:"truncated_cells"`
	} `json:"rows"`
}
type Monitor struct {
	mu       sync.RWMutex
	client   *http.Client
	endpoint string
	path     string
	snapshot Snapshot
}

var Default = &Monitor{
	client:   &http.Client{Timeout: 60 * time.Second, CheckRedirect: func(_ *http.Request, _ []*http.Request) error { return http.ErrUseLastResponse }},
	endpoint: endpoint,
	snapshot: Snapshot{Models: []Model{}, Stale: true},
}
var startOnce sync.Once

func Start() {
	startOnce.Do(func() {
		Default.path = os.Getenv("ARENA_RANKING_CACHE_FILE")
		if Default.path == "" {
			Default.path = "arena-ranking-cache.json"
		}
		Default.load()
		go func() {
			ticker := time.NewTicker(5 * time.Minute)
			defer ticker.Stop()
			for {
				snapshot := Default.Snapshot()
				if snapshot.Stale || time.Since(snapshot.FetchedAt) >= refreshInterval {
					if err := Default.refresh(context.Background()); err != nil {
						common.SysError("Arena leaderboard refresh failed: " + err.Error())
					}
				}
				<-ticker.C
			}
		}()
	})
}

func (m *Monitor) Snapshot() Snapshot {
	m.mu.RLock()
	defer m.mu.RUnlock()
	snapshot := m.snapshot
	snapshot.Models = append([]Model{}, snapshot.Models...)
	snapshot.Stale = snapshot.Stale || time.Since(snapshot.FetchedAt) > 2*refreshInterval
	return snapshot
}

func (m *Monitor) refresh(ctx context.Context) error {
	snapshot, err := m.fetch(ctx)
	m.mu.Lock()
	if err != nil {
		m.snapshot.CheckedAt = time.Now().UTC()
		m.snapshot.Stale = true
		m.mu.Unlock()
		return err
	}
	m.snapshot = snapshot
	m.mu.Unlock()
	if m.path == "" {
		return nil
	}
	data, err := common.Marshal(snapshot)
	if err != nil {
		return err
	}
	// Replace the last successful snapshot atomically; a failed fetch never destroys it.
	file, err := os.CreateTemp(filepath.Dir(m.path), ".arena-ranking-*")
	if err != nil {
		return err
	}
	defer os.Remove(file.Name())
	if _, err = file.Write(data); err != nil {
		file.Close()
		return err
	}
	if err = file.Close(); err != nil {
		return err
	}
	return os.Rename(file.Name(), m.path)
}

func (m *Monitor) load() {
	file, err := os.Open(m.path)
	if err != nil {
		return
	}
	defer file.Close()
	var saved Snapshot
	if common.DecodeJson(io.LimitReader(file, maxPayload), &saved) != nil || saved.Scope != rankingScope || len(saved.Models) == 0 || len(saved.Models) > maxRankingModels || saved.FetchedAt.IsZero() {
		return
	}
	if _, err := time.Parse(time.DateOnly, saved.PublishedAt); err != nil {
		return
	}
	for _, model := range saved.Models {
		if !validModel(model) {
			return
		}
	}
	saved.Stale = true // Confirm with the source after each restart.
	m.snapshot = saved
}

func validModel(model Model) bool {
	return strings.TrimSpace(model.Name) != "" && len(model.Name) <= 200 && strings.TrimSpace(model.Organization) != "" && model.Rating > 0 && !math.IsNaN(model.Rating) && !math.IsInf(model.Rating, 0)
}

func (m *Monitor) fetch(ctx context.Context) (Snapshot, error) {
	query := url.Values{
		"dataset": {"lmarena-ai/leaderboard-dataset"}, "config": {"text_style_control"}, "split": {"latest"},
		"where":   {`"category" = 'overall'`},
		"orderby": {`"rating" DESC`}, "offset": {"0"}, "length": {fmt.Sprint(maxRankingModels)},
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, m.endpoint+"?"+query.Encode(), nil)
	if err != nil {
		return Snapshot{}, err
	}
	req.Header.Set("Accept", "application/json")
	resp, err := m.client.Do(req)
	if err != nil {
		return Snapshot{}, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return Snapshot{}, fmt.Errorf("upstream HTTP %d", resp.StatusCode)
	}
	data, err := io.ReadAll(io.LimitReader(resp.Body, maxPayload+1))
	if err != nil {
		return Snapshot{}, err
	}
	if len(data) > maxPayload {
		return Snapshot{}, fmt.Errorf("upstream response too large")
	}
	var payload sourceResponse
	if err := common.Unmarshal(data, &payload); err != nil {
		return Snapshot{}, err
	}
	if len(payload.Rows) == 0 || len(payload.Rows) > maxRankingModels {
		return Snapshot{}, fmt.Errorf("invalid leaderboard size")
	}
	now := time.Now().UTC()
	snapshot := Snapshot{Scope: rankingScope, Models: []Model{}, FetchedAt: now, CheckedAt: now}
	seen := make(map[string]bool)
	for _, item := range payload.Rows {
		row := item.Row
		if len(item.TruncatedCells) > 0 || !validModel(row.Model) || row.Category != "overall" || seen[row.Name] {
			return Snapshot{}, fmt.Errorf("invalid leaderboard row")
		}
		if _, err := time.Parse(time.DateOnly, row.PublishedAt); err != nil {
			return Snapshot{}, fmt.Errorf("invalid publication date")
		}
		if snapshot.PublishedAt != "" && snapshot.PublishedAt != row.PublishedAt {
			return Snapshot{}, fmt.Errorf("mixed leaderboard dates")
		}
		snapshot.PublishedAt = row.PublishedAt
		seen[row.Name] = true
		snapshot.Models = append(snapshot.Models, row.Model)
	}
	slices.SortFunc(snapshot.Models, func(a, b Model) int {
		if a.Rating > b.Rating {
			return -1
		}
		if a.Rating < b.Rating {
			return 1
		}
		return strings.Compare(a.Name, b.Name)
	})
	return snapshot, nil
}
