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
			if !frontendFS.Exists("/", "/docs/") {
				c.AbortWithStatus(http.StatusNotFound)
				return
			}
			c.Request.URL.Path = "/docs/"
			c.Next()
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
