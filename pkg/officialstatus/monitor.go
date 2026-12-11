// Package officialstatus samples public vendor status feeds, never model APIs.
package officialstatus

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"sync"
	"time"

	"github.com/QuantumNous/new-api/common"
)

type Component struct {
	ID     string `json:"id"`
	Name   string `json:"name"`
	Status string `json:"status"`
	Group  bool   `json:"group"`
}
type Incident struct {
	Name      string `json:"name"`
	Status    string `json:"status"`
	UpdatedAt string `json:"updated_at"`
}
type Day struct {
	Date    string            `json:"date"`
	States  map[string]string `json:"states"`
	Samples int               `json:"samples"`
}
type Provider struct {
	ID         string      `json:"id"`
	Name       string      `json:"name"`
	URL        string      `json:"url"`
	Status     string      `json:"status"`
	CheckedAt  string      `json:"checked_at"`
	UpdatedAt  string      `json:"updated_at"`
	Available  bool        `json:"available"`
	Components []Component `json:"components"`
	Incidents  []Incident  `json:"incidents"`
	History    []Day       `json:"history"`
}
type Monitor struct {
	mu        sync.RWMutex
	providers []Provider
	client    *http.Client
	path      string
}

var Default = &Monitor{client: &http.Client{Timeout: 12 * time.Second, CheckRedirect: func(_ *http.Request, _ []*http.Request) error { return http.ErrUseLastResponse }}, providers: []Provider{
	{ID: "openai", Name: "OpenAI", URL: "https://status.openai.com"},
	{ID: "claude", Name: "Claude", URL: "https://status.claude.com"},
}}
var startOnce sync.Once

func Start() {
	startOnce.Do(func() {
		Default.path = os.Getenv("OFFICIAL_STATUS_HISTORY_FILE")
		if Default.path == "" {
			Default.path = "official-status-history.json"
		}
		if data, err := os.ReadFile(Default.path); err == nil {
			var saved map[string][]Day
			if common.Unmarshal(data, &saved) == nil {
				for i := range Default.providers {
					Default.providers[i].History = saved[Default.providers[i].ID]
				}
			}
		}
		go func() {
			Default.poll()
			ticker := time.NewTicker(15 * time.Minute)
			defer ticker.Stop()
			for range ticker.C {
				Default.poll()
			}
		}()
	})
}

func (m *Monitor) Snapshot() []Provider {
	m.mu.RLock()
	defer m.mu.RUnlock()
	// Every poll replaces slices/maps rather than modifying published snapshots.
	return append([]Provider(nil), m.providers...)
}

func severity(status string) int {
	switch status {
	case "operational":
		return 0
	case "under_maintenance":
		return 1
	case "degraded_performance":
		return 2
	case "partial_outage":
		return 3
	case "major_outage":
		return 4
	default:
		return 5
	}
}
func normalize(status string) string {
	if severity(status) == 5 {
		return "unknown"
	}
	return status
}
func sample(history []Day, states map[string]string, now time.Time) []Day {
	date := now.UTC().Format("2006-01-02")
	cutoff := now.UTC().AddDate(0, 0, -89).Format("2006-01-02")
	result := make([]Day, 0, 90)
	today := Day{Date: date, States: map[string]string{}}
	for _, day := range history {
		if day.Date == date {
			today.Samples = day.Samples
			for k, v := range day.States {
				today.States[k] = v
			}
		} else if day.Date >= cutoff && day.Date < date {
			result = append(result, day)
		}
	}
	for id, status := range states {
		if old, ok := today.States[id]; !ok || severity(status) > severity(old) {
			today.States[id] = status
		}
	}
	today.Samples++
	return append(result, today)
}

func (m *Monitor) fetch(p Provider, now time.Time) Provider {
	p.Available = false
	p.Status = "unknown"
	p.CheckedAt = now.UTC().Format(time.RFC3339)
	// A failed fetch must not look like a current healthy result.
	p.Components = nil
	p.Incidents = nil
	states := map[string]string{"overall": "unknown"}
	// A failed refresh must not leave a previously sampled component looking
	// current and healthy in today's history.
	today := now.UTC().Format("2006-01-02")
	for _, day := range p.History {
		if day.Date == today {
			for id := range day.States {
				if id != "overall" {
					states[id] = "unknown"
				}
			}
		}
	}
	for _, component := range p.Components {
		states[component.ID] = "unknown"
	}
	req, err := http.NewRequestWithContext(context.Background(), http.MethodGet, p.URL+"/api/v2/summary.json", nil)
	if err == nil {
		var resp *http.Response
		resp, err = m.client.Do(req)
		if err == nil {
			defer resp.Body.Close()
			if resp.StatusCode == http.StatusOK {
				var feed struct {
					Page struct {
						ID        string `json:"id"`
						UpdatedAt string `json:"updated_at"`
					} `json:"page"`
					Status struct {
						Indicator string `json:"indicator"`
					} `json:"status"`
					Components []Component `json:"components"`
					Incidents  []Incident  `json:"incidents"`
				}
				body, readErr := io.ReadAll(io.LimitReader(resp.Body, 2<<20))
				if readErr == nil && common.Unmarshal(body, &feed) == nil && feed.Page.ID != "" && len(feed.Components) > 0 {
					switch feed.Status.Indicator {
					case "none":
						p.Status = "operational"
					case "minor":
						p.Status = "degraded_performance"
					case "major":
						p.Status = "partial_outage"
					case "critical":
						p.Status = "major_outage"
					case "maintenance":
						p.Status = "under_maintenance"
					}
					p.Available = true
					p.UpdatedAt = feed.Page.UpdatedAt
					p.Components = feed.Components
					p.Incidents = feed.Incidents
					states["overall"] = p.Status
					for i := range p.Components {
						c := &p.Components[i]
						c.Status = normalize(c.Status)
						states[c.ID] = c.Status
					}
				}
			}
		}
	}
	p.History = sample(p.History, states, now)
	return p
}

func (m *Monitor) poll() {
	providers := m.Snapshot()
	var wg sync.WaitGroup
	for i := range providers {
		wg.Add(1)
		go func() { defer wg.Done(); providers[i] = m.fetch(providers[i], time.Now()) }()
	}
	wg.Wait()
	m.mu.Lock()
	m.providers = providers
	m.mu.Unlock()
	if err := m.persist(providers); err != nil {
		common.SysError(fmt.Sprintf("official status history: %v", err))
	}
}
func (m *Monitor) persist(providers []Provider) error {
	saved := make(map[string][]Day, len(providers))
	for _, p := range providers {
		saved[p.ID] = p.History
	}
	data, err := common.Marshal(saved)
	if err != nil {
		return err
	}
	if err = os.MkdirAll(filepath.Dir(m.path), 0700); err != nil {
		return err
	}
	temp, err := os.CreateTemp(filepath.Dir(m.path), ".official-status-*")
	if err != nil {
		return err
	}
	defer os.Remove(temp.Name())
	if _, err = temp.Write(data); err != nil {
		temp.Close()
		return err
	}
	if err = temp.Close(); err != nil {
		return err
	}
	return os.Rename(temp.Name(), m.path)
}
