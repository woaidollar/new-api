package middleware

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"

	"github.com/gin-contrib/static"
	"github.com/gin-gonic/gin"
	"github.com/stretchr/testify/require"
)

func TestServeDocsPagesResolvesVitePressCleanURLs(t *testing.T) {
	gin.SetMode(gin.TestMode)
	frontendDir := t.TempDir()
	require.NoError(t, os.MkdirAll(filepath.Join(frontendDir, "docs"), 0o755))
	require.NoError(t, os.WriteFile(filepath.Join(frontendDir, "docs", "guide.html"), []byte("guide page"), 0o644))
	frontendFS := static.LocalFile(frontendDir, false)

	router := gin.New()
	router.NoRoute(ServeDocsPages(frontendFS), ServeFrontendFiles(frontendFS), func(c *gin.Context) {
		c.String(http.StatusOK, "application fallback")
	})

	request := httptest.NewRequest(http.MethodGet, "/docs/guide", nil)
	response := httptest.NewRecorder()
	router.ServeHTTP(response, request)

	require.Equal(t, http.StatusOK, response.Code)
	require.Equal(t, "guide page", response.Body.String())
}

func TestServeDocsPagesDoesNotFallBackToTheApplication(t *testing.T) {
	gin.SetMode(gin.TestMode)
	frontendFS := static.LocalFile(t.TempDir(), false)
	router := gin.New()
	router.NoRoute(ServeDocsPages(frontendFS), func(c *gin.Context) {
		c.String(http.StatusOK, "application fallback")
	})

	request := httptest.NewRequest(http.MethodGet, "/docs/missing-page", nil)
	response := httptest.NewRecorder()
	router.ServeHTTP(response, request)

	require.Equal(t, http.StatusNotFound, response.Code)
}

func TestServeDocsPagesServesDocsRootWithOrWithoutTrailingSlash(t *testing.T) {
	gin.SetMode(gin.TestMode)
	frontendDir := t.TempDir()
	require.NoError(t, os.MkdirAll(filepath.Join(frontendDir, "docs"), 0o755))
	require.NoError(t, os.WriteFile(filepath.Join(frontendDir, "docs", "index.html"), []byte("docs home"), 0o644))
	frontendFS := static.LocalFile(frontendDir, false)
	router := gin.New()
	router.NoRoute(ServeDocsPages(frontendFS), ServeFrontendFiles(frontendFS))

	for _, path := range []string{"/docs", "/docs/"} {
		request := httptest.NewRequest(http.MethodGet, path, nil)
		response := httptest.NewRecorder()
		router.ServeHTTP(response, request)

		require.Equal(t, http.StatusOK, response.Code, path)
		require.Equal(t, "docs home", response.Body.String(), path)
		require.Empty(t, response.Header().Get("Location"), path)
		require.Equal(
			t,
			"no-store, no-cache, must-revalidate, max-age=0",
			response.Header().Get("Cache-Control"),
			path,
		)
	}
}
