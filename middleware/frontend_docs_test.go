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

func TestServeDocsPagesRedirectsDocsRoot(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	router.NoRoute(ServeDocsPages(static.LocalFile(t.TempDir(), false)))

	request := httptest.NewRequest(http.MethodGet, "/docs", nil)
	response := httptest.NewRecorder()
	router.ServeHTTP(response, request)

	require.Equal(t, http.StatusPermanentRedirect, response.Code)
	require.Equal(t, "/docs/", response.Header().Get("Location"))
}
