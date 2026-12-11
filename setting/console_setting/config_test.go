package console_setting

import (
	"testing"

	"github.com/QuantumNous/new-api/setting/config"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestGroupDisplayNamesRoundTripPreservesIdentifiers(t *testing.T) {
	current := defaultConsoleSetting
	labels := `{"default":{"en":"Standard"},"vip":{"en":"Premium","fr":"Membre VIP"}}`
	err := config.UpdateConfigFromMap(&current, map[string]string{"group_display_names": labels})
	require.NoError(t, err)
	exported, err := config.ConfigToMap(&current)
	require.NoError(t, err)
	assert.Equal(t, labels, exported["group_display_names"])
	restored := defaultConsoleSetting
	require.NoError(t, config.UpdateConfigFromMap(&restored, exported))
	assert.Equal(t, labels, restored.GroupDisplayNames)
	assert.Equal(t, defaultConsoleSetting.Announcements, restored.Announcements)
}
