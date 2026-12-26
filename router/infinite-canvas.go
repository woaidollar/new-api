package router

import (
	"bytes"
	"io"
	"io/fs"
	"net/http"
	"path"
	"regexp"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

const infiniteCanvasPrefix = "/infinite-canvas"

var canvasFingerprintedAsset = regexp.MustCompile(`-[A-Za-z0-9_-]{8}\.[^.]+$`)

func registerInfiniteCanvas(router *gin.Engine, build fs.FS) {
	handler := serveInfiniteCanvas(build)
	router.GET(infiniteCanvasPrefix, handler)
	router.HEAD(infiniteCanvasPrefix, handler)
	router.GET(infiniteCanvasPrefix+"/*filepath", handler)
	router.HEAD(infiniteCanvasPrefix+"/*filepath", handler)
}

// serveInfiniteCanvas serves the separately built Web app from the embedded frontend.
func serveInfiniteCanvas(build fs.FS) gin.HandlerFunc {
	root, _ := fs.Sub(build, "web/dist/infinite-canvas")
	return func(c *gin.Context) {
		p := c.Request.URL.Path
		if p != infiniteCanvasPrefix && !strings.HasPrefix(p, infiniteCanvasPrefix+"/") {
			return
		}
		c.Abort()
		if p == infiniteCanvasPrefix {
			target := *c.Request.URL
			target.Path += "/"
			c.Redirect(http.StatusMovedPermanently, target.RequestURI())
			return
		}
		if c.Request.Method != http.MethodGet && c.Request.Method != http.MethodHead {
			c.Status(http.StatusMethodNotAllowed)
			return
		}
		name := strings.TrimPrefix(p, infiniteCanvasPrefix+"/")
		if name == "" {
			name = "index.html"
		}
		if !fs.ValidPath(name) {
			c.Status(http.StatusNotFound)
			return
		}
		if file, err := root.Open(name); err == nil {
			info, err := file.Stat()
			if err != nil {
				file.Close()
				c.Status(http.StatusNotFound)
				return
			}
			if info.IsDir() {
				file.Close()
			} else {
				defer file.Close()
				if strings.HasPrefix(name, "assets/") && canvasFingerprintedAsset.MatchString(path.Base(name)) {
					c.Header("Cache-Control", "public, max-age=31536000, immutable")
				}
				var content io.ReadSeeker
				if seeker, ok := file.(io.ReadSeeker); ok {
					content = seeker
				} else {
					data, err := io.ReadAll(file)
					if err != nil {
						c.Status(http.StatusInternalServerError)
						return
					}
					content = bytes.NewReader(data)
				}
				http.ServeContent(c.Writer, c.Request, name, time.Time{}, content)
				return
			}
		}
		if path.Ext(name) != "" {
			c.Status(http.StatusNotFound)
			return
		}
		index, err := fs.ReadFile(root, "index.html")
		if err != nil {
			c.Status(http.StatusServiceUnavailable)
			return
		}
		c.Header("Cache-Control", "no-cache")
		c.Data(http.StatusOK, "text/html; charset=utf-8", index)
	}
}
