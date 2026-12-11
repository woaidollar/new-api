package controller

import (
	"github.com/QuantumNous/new-api/pkg/officialstatus"
	"github.com/gin-gonic/gin"
	"net/http"
)

func GetOfficialStatus(c *gin.Context) {
	c.Header("Cache-Control", "public, max-age=60")
	c.JSON(http.StatusOK, gin.H{"success": true, "data": officialstatus.Default.Snapshot()})
}
