package controller

import (
	"github.com/QuantumNous/new-api/pkg/arenaranking"
	"github.com/gin-gonic/gin"
	"net/http"
)

func GetArenaRanking(c *gin.Context) {
	c.Header("Cache-Control", "public, max-age=60")
	c.JSON(http.StatusOK, gin.H{"success": true, "data": arenaranking.Default.Snapshot()})
}
