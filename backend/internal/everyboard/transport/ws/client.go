package ws

import (
	"context"

	"github.com/EveryBoard/EveryBoard/internal/everyboard/apperror"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/handler"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/logger"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/model"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/notification"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/protocol"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/session"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/store"
	"github.com/coder/websocket"
)

type clientSession struct {
	connection    *websocket.Conn
	user          model.MinimalUser
	store         store.Store
	connections   *session.ConnectionManager[*websocket.Conn]
	subscriptions *session.SubscriptionManager[*websocket.Conn]
	handlers      handler.Handler
}

func newClientSession(
	connection *websocket.Conn,
	user model.MinimalUser,
	store store.Store,
	connections *session.ConnectionManager[*websocket.Conn],
	subscriptions *session.SubscriptionManager[*websocket.Conn],
	notifier notification.Notifier,
) clientSession {
	return clientSession{
		connection:    connection,
		user:          user,
		store:         store,
		connections:   connections,
		subscriptions: subscriptions,
		handlers:      handler.New(connection, user, store, connections, subscriptions, notifier),
	}
}

func (c clientSession) start(ctx context.Context) error {
	c.connection.SetReadLimit(32768)

	c.connections.AddConnection(ctx, c.user, c.connection)
	defer c.connections.RemoveConnection(c.user, c.connection)

	if err := c.sendInitialState(); err != nil {
		return err
	}

	c.readMessages(ctx)
	return nil
}

func (c clientSession) sendInitialState() error {
	currentGame, err := c.store.GetCurrentGame(c.user)
	if err != nil {
		return err
	}
	c.connections.SendMessage(c.connection, protocol.CurrentGameUpdateMessage{
		CurrentGame: currentGame,
	})
	return nil
}

func (c clientSession) readMessages(ctx context.Context) {
	for {
		_, msg, err := c.connection.Read(ctx)
		if err != nil {
			c.disconnect()
			return
		}
		c.handleMessage(msg)
	}
}

func (c clientSession) handleMessage(msg []byte) {
	logger.Debug.Printf("<<< [%v] %v", c.user.Name, string(msg))
	messageType, messageData, err := protocol.DecodeIncomingMessage(msg)
	if err != nil {
		c.handlers.SendError(apperror.ErrorUnknownMessage)
		return
	}
	c.handlers.Handle(messageType, messageData)
}

func (c clientSession) disconnect() {
	logger.Info.Printf("[%v] Disconnect", c.user.Name)
	if err := c.handlers.ClientLeft(); err != nil {
		logger.Error.Printf("Error when disconnecting client: %v", err)
	}
}
