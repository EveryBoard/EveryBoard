package ws

import (
	"github.com/EveryBoard/EveryBoard/internal/everyboard/auth"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/notification"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/session"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/store"
	"github.com/coder/websocket"
)

type Dependencies struct {
	Firebase      auth.FirebaseLike
	Store         store.Store
	Subscriptions *session.SubscriptionManager[*websocket.Conn]
	Connections   *session.ConnectionManager[*websocket.Conn]
	Origin        string
	Notifier      notification.Notifier
}
