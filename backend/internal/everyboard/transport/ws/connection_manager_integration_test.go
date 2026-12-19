package ws

import (
	"fmt"
	"strconv"
	"testing"
	"time"

	"github.com/EveryBoard/EveryBoard/internal/everyboard/model"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/protocol"
	"github.com/stretchr/testify/require"
)

func TestConnectionMessageQueueHandlesBurst(t *testing.T) {
	stopServer, _, config := PrepareServer(t)
	defer stopServer()

	c := EstablishWebSocketConnection(t, "victim")
	defer func() { _ = c.CloseNow() }()
	clients := config.Connections.AllUserConnections(model.MinimalUser{ID: "victim", Name: "victim"})
	require.Len(t, clients, 1)
	for client := range clients {
		for i := range 100 {
			config.Connections.SendMessage(client, protocol.ErrorMessage{Reason: strconv.Itoa(i)})
		}
	}
	for i := range 100 {
		expectMessage(t, c, fmt.Sprintf(`["Error",{"reason":"%d"}]`, i))
	}
}

func TestConnectionRemovedAfterClientCloses(t *testing.T) {
	stopServer, _, config := PrepareServer(t)
	defer stopServer()

	c := EstablishWebSocketConnection(t, "user1")
	defer func() { _ = c.CloseNow() }()
	user := model.MinimalUser{ID: "user1", Name: "user1"}
	require.Len(t, config.Connections.AllUserConnections(user), 1)

	require.NoError(t, c.CloseNow())
	require.Eventually(t, func() bool {
		return len(config.Connections.AllUserConnections(user)) == 0
	}, time.Second, 10*time.Millisecond)
}
