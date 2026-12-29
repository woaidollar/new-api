package model

import "sync"

// Closing the stream before HTTP shutdown lets the normal quota flush run
// without waiting for browser tabs to close.
var DashboardShutdown = make(chan struct{})

// Each subscription queues at most one notification per topic. No connection,
// database query or network write is made by the request recording usage.
type DashboardSubscription struct {
	Usage  chan struct{}
	Wallet chan struct{}
	Global chan struct{}
}

var dashboardListeners = struct {
	sync.RWMutex
	users  map[int]map[*DashboardSubscription]struct{}
	admins map[*DashboardSubscription]struct{}
}{
	users:  make(map[int]map[*DashboardSubscription]struct{}),
	admins: make(map[*DashboardSubscription]struct{}),
}

func SubscribeDashboard(userID int, admin bool) (*DashboardSubscription, func()) {
	s := &DashboardSubscription{Usage: make(chan struct{}, 1), Wallet: make(chan struct{}, 1)}
	dashboardListeners.Lock()
	if dashboardListeners.users[userID] == nil {
		dashboardListeners.users[userID] = make(map[*DashboardSubscription]struct{})
	}
	dashboardListeners.users[userID][s] = struct{}{}
	if admin {
		s.Global = make(chan struct{}, 1)
		dashboardListeners.admins[s] = struct{}{}
	}
	dashboardListeners.Unlock()

	return s, func() {
		dashboardListeners.Lock()
		defer dashboardListeners.Unlock()
		delete(dashboardListeners.admins, s)
		delete(dashboardListeners.users[userID], s)
		if len(dashboardListeners.users[userID]) == 0 {
			delete(dashboardListeners.users, userID)
		}
	}
}

func signalDashboard(ch chan struct{}) {
	select {
	case ch <- struct{}{}:
	default:
	}
}

func notifyDashboardUsage(userID int) {
	dashboardListeners.RLock()
	defer dashboardListeners.RUnlock()
	for s := range dashboardListeners.users[userID] {
		signalDashboard(s.Usage)
	}
	for s := range dashboardListeners.admins {
		signalDashboard(s.Global)
	}
}

func notifyDashboardWallet(userID int) {
	dashboardListeners.RLock()
	defer dashboardListeners.RUnlock()
	for s := range dashboardListeners.users[userID] {
		signalDashboard(s.Wallet)
	}
}
