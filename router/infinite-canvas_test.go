package router

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"testing/fstest"

	"github.com/gin-gonic/gin"
)

func TestInfiniteCanvasRoutes(t *testing.T) {
	build := fstest.MapFS{
		"web/dist/infinite-canvas/index.html":    {Data: []byte("canvas index")},
		"web/dist/infinite-canvas/assets/app.js": {Data: []byte("app script")},
	}
	r := gin.New()
	registerInfiniteCanvas(r, build)
	r.GET("/:page", func(c *gin.Context) { c.String(200, "newapi") })
	for _, tc := range []struct {
		path, body string
		status     int
	}{
		{"/infinite-canvas", "", 301},
		{"/infinite-canvas/", "canvas index", 200},
		{"/infinite-canvas/canvas/project", "canvas index", 200},
		{"/infinite-canvas/assets/app.js", "app script", 200},
		{"/infinite-canvas/assets/missing.js", "", 404},
		{"/canvas", "newapi", 200},
	} {
		w := httptest.NewRecorder()
		r.ServeHTTP(w, httptest.NewRequest(http.MethodGet, tc.path, nil))
		if w.Code != tc.status || (tc.body != "" && w.Body.String() != tc.body) {
			t.Errorf("%s: status %d body %q", tc.path, w.Code, w.Body.String())
		}
	}
}
