package controller

import (
	"net/http"
	"strconv"
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/model"

	"github.com/gin-gonic/gin"
)

func parseFlowQuotaTimeRange(c *gin.Context) (int64, int64, bool) {
	startTimestamp, err := strconv.ParseInt(c.Query("start_timestamp"), 10, 64)
	if err != nil || startTimestamp <= 0 {
		common.ApiErrorMsg(c, "invalid start_timestamp")
		return 0, 0, false
	}
	endTimestamp, err := strconv.ParseInt(c.Query("end_timestamp"), 10, 64)
	if err != nil || endTimestamp <= 0 {
		common.ApiErrorMsg(c, "invalid end_timestamp")
		return 0, 0, false
	}
	if endTimestamp < startTimestamp {
		common.ApiErrorMsg(c, "invalid time range")
		return 0, 0, false
	}
	return startTimestamp, endTimestamp, true
}

func GetAllQuotaDates(c *gin.Context) {
	startTimestamp, _ := strconv.ParseInt(c.Query("start_timestamp"), 10, 64)
	endTimestamp, _ := strconv.ParseInt(c.Query("end_timestamp"), 10, 64)
	username := c.Query("username")
	if c.Query("live") == "1" {
		dashboardUsage(c, 0, username, startTimestamp, endTimestamp)
		return
	}
	dates, err := model.GetAllQuotaDates(startTimestamp, endTimestamp, username)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "",
		"data":    dates,
	})
	return
}

func GetQuotaDatesByUser(c *gin.Context) {
	startTimestamp, _ := strconv.ParseInt(c.Query("start_timestamp"), 10, 64)
	endTimestamp, _ := strconv.ParseInt(c.Query("end_timestamp"), 10, 64)
	dates, err := model.GetQuotaDataGroupByUser(startTimestamp, endTimestamp)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "",
		"data":    dates,
	})
}

func GetUserQuotaDates(c *gin.Context) {
	userId := c.GetInt("id")
	startTimestamp, _ := strconv.ParseInt(c.Query("start_timestamp"), 10, 64)
	endTimestamp, _ := strconv.ParseInt(c.Query("end_timestamp"), 10, 64)
	startTimestamp, err := limitLogTimeRange(startTimestamp, endTimestamp)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	if c.Query("live") == "1" {
		if userId <= 0 {
			c.AbortWithStatus(http.StatusUnauthorized)
			return
		}
		dashboardUsage(c, userId, "", startTimestamp, endTimestamp)
		return
	}
	dates, err := model.GetQuotaDataByUserId(userId, startTimestamp, endTimestamp)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "",
		"data":    dates,
	})
	return
}

func GetAllFlowQuotaDates(c *gin.Context) {
	startTimestamp, endTimestamp, ok := parseFlowQuotaTimeRange(c)
	if !ok {
		return
	}
	username := c.Query("username")
	dates, err := model.GetFlowQuotaData(startTimestamp, endTimestamp, username, 0, c.GetInt("role"))
	if err != nil {
		common.ApiError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "",
		"data":    dates,
	})
	return
}

func GetUserFlowQuotaDates(c *gin.Context) {
	userId := c.GetInt("id")
	startTimestamp, endTimestamp, ok := parseFlowQuotaTimeRange(c)
	if !ok {
		return
	}
	if _, err := limitLogTimeRange(startTimestamp, endTimestamp); err != nil {
		common.ApiError(c, err)
		return
	}
	dates, err := model.GetFlowQuotaData(startTimestamp, endTimestamp, "", userId, common.RoleCommonUser)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"message": "",
		"data":    dates,
	})
	return
}

func dashboardUsage(c *gin.Context, userID int, username string, start, end int64) {
	c.Header("Cache-Control", "private, no-store")
	snapshot, err := model.GetDashboardUsage(userID, username, start, end, c.Query("revision"))
	if err != nil {
		common.ApiError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true, "data": snapshot})
}

// DashboardEvents carries invalidations only. Each data request still has
// to pass the existing self/admin checks and query its own time range.
func DashboardEvents(c *gin.Context) {
	userID := c.GetInt("id")
	if userID <= 0 || c.GetString("session_id") == "" {
		c.AbortWithStatus(http.StatusUnauthorized)
		return
	}
	sub, unsubscribe := model.SubscribeDashboard(userID, c.GetInt("role") >= common.RoleAdminUser)
	defer unsubscribe()

	c.Header("Content-Type", "text/event-stream")
	c.Header("Cache-Control", "private, no-store, no-transform")
	c.Header("X-Accel-Buffering", "no")
	if _, err := c.Writer.WriteString("data: ready\n\n"); err != nil {
		return
	}
	c.Writer.Flush()

	// Batch bursts and bound the connection lifetime for session renewal.
	batch := time.NewTicker(3 * time.Second)
	defer batch.Stop()
	heartbeat := time.NewTicker(20 * time.Second)
	defer heartbeat.Stop()
	renew := time.NewTimer(5 * time.Minute)
	defer renew.Stop()
	for {
		var frame string
		select {
		case <-c.Request.Context().Done():
			return
		case <-model.DashboardShutdown:
			return
		case <-renew.C:
			return
		case <-heartbeat.C:
			frame = ": keep-alive\n\n"
		case <-batch.C:
			if dashboardChanged(sub.Usage) {
				frame += "data: usage\n\n"
			}
			if dashboardChanged(sub.Global) {
				frame += "data: global\n\n"
			}
			if dashboardChanged(sub.Wallet) {
				frame += "data: wallet\n\n"
			}
			if frame == "" {
				continue
			}
		}
		if _, err := c.Writer.WriteString(frame); err != nil {
			return
		}
		c.Writer.Flush()
	}
}

func dashboardChanged(ch <-chan struct{}) bool {
	select {
	case <-ch:
		return true
	default:
		return false
	}
}
