package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestCacheOnlyMakesFingerprintedStaticFilesImmutable(t *testing.T) {
	r := gin.New()
	r.Use(Cache())
	r.GET("/*path", func(c *gin.Context) { c.Status(http.StatusOK) })

	for _, tc := range []struct {
		path, want string
	}{
		{"/static/js/index.a3a7ff38c7.js", "public, max-age=31536000, immutable"},
		{"/static/js/index.js", "max-age=604800"},
		{"/", "no-store, no-cache, must-revalidate, max-age=0"},
	} {
		w := httptest.NewRecorder()
		r.ServeHTTP(w, httptest.NewRequest(http.MethodGet, tc.path, nil))
		if got := w.Header().Get("Cache-Control"); got != tc.want {
			t.Errorf("%s: Cache-Control = %q, want %q", tc.path, got, tc.want)
		}
	}
}
