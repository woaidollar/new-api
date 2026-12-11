package middleware

import (
	"net/http"
	"strings"

	"github.com/gin-contrib/static"
	"github.com/gin-gonic/gin"
)

// ServeDocsPages resolves VitePress clean URLs against its embedded HTML files.
func ServeDocsPages(frontendFS static.ServeFileSystem) gin.HandlerFunc {
	return func(c *gin.Context) {
		requestPath := c.Request.URL.Path
		if requestPath == "/docs" || requestPath == "/docs/" {
			const docsIndexPath = "/docs/index.html"
			file, err := frontendFS.Open(docsIndexPath)
			if err != nil {
				c.AbortWithStatus(http.StatusNotFound)
				return
			}
			defer file.Close()
			info, err := file.Stat()
			if err != nil {
				c.AbortWithStatus(http.StatusNotFound)
				return
			}
			c.Header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
			c.Abort()
			http.ServeContent(c.Writer, c.Request, "index.html", info.ModTime(), file)
			return
		}
		if !strings.HasPrefix(requestPath, "/docs/") {
			c.Next()
			return
		}

		if !frontendFS.Exists("/", requestPath) {
			htmlPath := requestPath + ".html"
			if !frontendFS.Exists("/", htmlPath) {
				c.AbortWithStatus(http.StatusNotFound)
				return
			}
			c.Request.URL.Path = htmlPath
		}
		c.Next()
	}
}
