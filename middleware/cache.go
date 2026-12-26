package middleware

import (
	"regexp"
	"strings"

	"github.com/gin-gonic/gin"
)

var fingerprintedStaticFile = regexp.MustCompile(`\.[0-9a-f]{10}\.[^.]+$`)

func Cache() func(c *gin.Context) {
	return func(c *gin.Context) {
		requestPath := c.Request.URL.Path
		isDocsHTML := strings.HasPrefix(requestPath, "/docs/") &&
			strings.HasSuffix(requestPath, ".html")
		if requestPath == "/" || isDocsHTML {
			c.Header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
		} else if strings.HasPrefix(requestPath, "/static/") && fingerprintedStaticFile.MatchString(requestPath) {
			c.Header("Cache-Control", "public, max-age=31536000, immutable")
		} else {
			c.Header("Cache-Control", "max-age=604800") // one week
		}
		c.Header("Cache-Version", "b688f2fb5be447c25e5aa3bd063087a83db32a288bf6a4f35f2d8db310e40b14")
		c.Next()
	}
}
