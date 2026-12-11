package arenaranking

import (
	"context"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

const fixture = `{"rows":[{"row":{"model_name":"GPT Example","organization":"openai","rating":1490.52,"category":"overall","leaderboard_publish_date":"2026-11-22"}},{"row":{"model_name":"Claude Example","organization":"anthropic","rating":1507.03,"category":"overall","leaderboard_publish_date":"2026-11-22"}}]}`

func TestRefreshSortsScoresAndPreservesSnapshotAfterFailure(t *testing.T) {
	fail := false
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		assert.Equal(t, "text_style_control", r.URL.Query().Get("config"))
		assert.Equal(t, "latest", r.URL.Query().Get("split"))
		assert.Equal(t, `"rating" DESC`, r.URL.Query().Get("orderby"))
		assert.Equal(t, "100", r.URL.Query().Get("length"))
		assert.Contains(t, r.URL.Query().Get("where"), `"category" = 'overall'`)
		assert.Equal(t, `"category" = 'overall'`, r.URL.Query().Get("where"))
		if fail {
			w.WriteHeader(http.StatusTooManyRequests)
			return
		}
		_, err := w.Write([]byte(fixture))
		assert.NoError(t, err)
	}))
	defer server.Close()
	monitor := &Monitor{client: server.Client(), endpoint: server.URL, path: filepath.Join(t.TempDir(), "cache.json")}
	require.NoError(t, monitor.refresh(context.Background()))
	snapshot := monitor.Snapshot()
	require.Len(t, snapshot.Models, 2)
	assert.Equal(t, "Claude Example", snapshot.Models[0].Name)
	assert.Equal(t, 1507.03, snapshot.Models[0].Rating)
	assert.Equal(t, "2026-11-22", snapshot.PublishedAt)
	assert.False(t, snapshot.Stale)
	saved, err := os.ReadFile(monitor.path)
	require.NoError(t, err)
	fail = true
	require.Error(t, monitor.refresh(context.Background()))
	stale := monitor.Snapshot()
	assert.True(t, stale.Stale)
	assert.Equal(t, snapshot.Models, stale.Models)
	assert.Equal(t, snapshot.FetchedAt, stale.FetchedAt)
	after, err := os.ReadFile(monitor.path)
	require.NoError(t, err)
	assert.Equal(t, saved, after)
	restored := &Monitor{path: monitor.path}
	restored.load()
	assert.Equal(t, snapshot.Models, restored.Snapshot().Models)
	assert.True(t, restored.Snapshot().Stale)
	snapshot.Models[0].Name = "modified copy"
	assert.Equal(t, "Claude Example", monitor.Snapshot().Models[0].Name)
}

func TestInvalidSourceDoesNotPublishMisleadingRanking(t *testing.T) {
	for name, payload := range map[string]string{
		"empty":          `{"rows":[]}`,
		"invalid JSON":   `not json`,
		"wrong category": strings.ReplaceAll(fixture, "overall", "coding"),
		"empty provider": strings.ReplaceAll(fixture, "openai", ""),
		"null rating":    strings.ReplaceAll(fixture, "1490.52", "null"),
		"mixed dates":    strings.Replace(fixture, "2026-11-22", "2026-11-21", 1),
		"missing date":   strings.ReplaceAll(fixture, "2026-11-22", ""),
		"oversized":      strings.Repeat(" ", maxPayload+1),
	} {
		t.Run(name, func(t *testing.T) {
			server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				_, err := w.Write([]byte(payload))
				assert.NoError(t, err)
			}))
			defer server.Close()
			monitor := &Monitor{client: server.Client(), endpoint: server.URL}
			require.Error(t, monitor.refresh(context.Background()))
			assert.Empty(t, monitor.Snapshot().Models)
			assert.True(t, monitor.Snapshot().Stale)
		})
	}
}

func TestAllProvidersCanRankByScore(t *testing.T) {
	for _, provider := range []string{"google", "meta", "xai", "new-provider"} {
		t.Run(provider, func(t *testing.T) {
			payload := strings.ReplaceAll(fixture, "openai", provider)
			payload = strings.ReplaceAll(payload, "1490.52", "1526.54")
			server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				_, err := w.Write([]byte(payload))
				require.NoError(t, err)
			}))
			defer server.Close()
			monitor := &Monitor{client: server.Client(), endpoint: server.URL}
			require.NoError(t, monitor.refresh(context.Background()))
			assert.Equal(t, provider, monitor.Snapshot().Models[0].Organization)
		})
	}
}

func TestOldFilteredCacheIsNotUsedAsGlobalRanking(t *testing.T) {
	path := filepath.Join(t.TempDir(), "cache.json")
	require.NoError(t, os.WriteFile(path, []byte(`{"models":[{"model_name":"Claude Example","organization":"anthropic","rating":1507}],"published_at":"2026-11-22","fetched_at":"2026-12-05T12:00:00Z"}`), 0600))
	monitor := &Monitor{path: path}
	monitor.load()
	assert.Empty(t, monitor.Snapshot().Models)
}
