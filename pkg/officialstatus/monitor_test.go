package officialstatus

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestOfficialFeedSamplingAndPersistence(t *testing.T) {
	now := time.Date(2026, 12, 5, 12, 0, 0, 0, time.UTC)
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		assert.Equal(t, "/api/v2/summary.json", r.URL.Path)
		_, _ = w.Write([]byte(`{"page":{"id":"official","updated_at":"2026-12-05T12:00:00Z"},"status":{"indicator":"minor"},"components":[{"id":"api","name":"API","status":"degraded_performance"}],"incidents":[{"name":"Incident","status":"investigating"}]}`))
	}))
	defer server.Close()
	m := Monitor{client: server.Client(), path: filepath.Join(t.TempDir(), "history.json")}
	p := m.fetch(Provider{ID: "test", URL: server.URL}, now)
	require.True(t, p.Available)
	assert.Equal(t, "degraded_performance", p.Status)
	require.Len(t, p.History, 1)
	assert.Equal(t, "degraded_performance", p.History[0].States["api"])
	assert.Equal(t, "Incident", p.Incidents[0].Name)
	require.NoError(t, m.persist([]Provider{p}))
	data, err := os.ReadFile(m.path)
	require.NoError(t, err)
	var saved map[string][]Day
	require.NoError(t, common.Unmarshal(data, &saved))
	assert.Equal(t, p.History, saved["test"])
}
func TestFailedOrMalformedFeedIsUnknown(t *testing.T) {
	now := time.Now().UTC()
	for _, body := range []string{`<html>Unavailable</html>`, `{}`, `{"page":{"id":"x"},"components":[]}`} {
		t.Run(body, func(t *testing.T) {
			server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { _, _ = w.Write([]byte(body)) }))
			defer server.Close()
			m := Monitor{client: server.Client()}
			p := m.fetch(Provider{
				URL:       server.URL,
				Available: true,
				Status:    "operational",
				Components: []Component{
					{ID: "api", Name: "API", Status: "operational"},
				},
				History: []Day{{
					Date:   now.Format("2006-01-02"),
					States: map[string]string{"overall": "operational", "api": "operational"},
				}},
			}, now)
			assert.False(t, p.Available)
			assert.Equal(t, "unknown", p.Status)
			assert.Equal(t, "unknown", p.History[0].States["overall"])
			assert.Equal(t, "unknown", p.History[0].States["api"])
		})
	}
}
func TestDailyWorstStatusRetentionAndGaps(t *testing.T) {
	now := time.Date(2026, 12, 5, 12, 0, 0, 0, time.UTC)
	old := []Day{{Date: "2025-01-01", States: map[string]string{"api": "operational"}}, {Date: "2026-12-03", States: map[string]string{"api": "operational"}}}
	history := sample(old, map[string]string{"api": "partial_outage"}, now)
	history = sample(history, map[string]string{"api": "operational"}, now.Add(time.Hour))
	require.Len(t, history, 2)
	assert.Equal(t, "2026-12-03", history[0].Date)
	assert.Equal(t, "partial_outage", history[1].States["api"])
	assert.Equal(t, 2, history[1].Samples)
	assert.NotContains(t, history[1].States, "new-component")
	assert.Equal(t, "operational", old[0].States["api"])
}
