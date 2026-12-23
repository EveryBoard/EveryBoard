package ws

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/EveryBoard/EveryBoard/internal/everyboard/model"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/session"
	"github.com/coder/websocket"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestAuthenticateBot(t *testing.T) {
	// Given a request authenticated as a bot
	handler := &Handler{firebase: FirebaseMock{
		Users: map[string]map[string]any{
			"bot": {
				"username": "EveryBot",
				"isBot":    true,
			},
		},
	}}
	req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/ws", nil)
	req.Header.Set("Sec-WebSocket-Protocol", tokenForUser("bot"))

	// When authenticating the request
	user, err := handler.authenticate(req)

	// Then the authenticated user should retain its bot identity
	require.NoError(t, err, "failed to authenticate bot")
	assert.Equal(t, model.MinimalUser{ID: "bot", Name: "EveryBot", IsBot: true}, user)
}

func TestServeHTTPUnauthorized(t *testing.T) {
	// Given a WebSocket handler and a request without authentication
	fakeStore := NewFakeStore()
	subscriptions := session.NewSubscriptionManager[*websocket.Conn]()
	connections := session.NewConnectionManager[*websocket.Conn]()
	handler := New(Dependencies{
		Firebase:      FirebaseMock{},
		Store:         fakeStore,
		Subscriptions: &subscriptions,
		Connections:   &connections,
		Origin:        "*",
	})

	req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/ws", nil)
	rr := httptest.NewRecorder()

	// When serving the request
	handler.ServeHTTP(rr, req)

	// Then the request should be rejected as unauthorized
	assert.Equal(t, http.StatusUnauthorized, rr.Code, "expected status 401")
}

func TestWebSocketRequest(t *testing.T) {
	// Given a running WebSocket server and valid authentication
	stopServer, _, _ := PrepareServer(t)
	defer stopServer()

	headers := http.Header{}
	headers.Set("Sec-WebSocket-Protocol", tokenForUser("foo"))

	// When establishing a WebSocket connection
	c, statusCode, err := dialWebSocket(t, testWebSocketURL("/ws"), headers)
	require.NoError(t, err, "Dial failed")
	defer func() { _ = c.CloseNow() }()

	// Then the HTTP connection should be upgraded to WebSocket
	assert.Equal(t, http.StatusSwitchingProtocols, statusCode, "expected websocket upgrade")
	assert.Equal(t, "Authorization", c.Subprotocol())

	// And the connection should receive its initial state
	ctx, cancel := context.WithTimeout(t.Context(), time.Second)
	defer cancel()
	_, _, err = c.Read(ctx)
	require.NoError(t, err, "failed to read message")
}

func TestWebSocketOrigin(t *testing.T) {
	// Given a WebSocket server configured with one allowed origin
	const allowedOrigin = "https://everyboard.example"
	subscriptions := session.NewSubscriptionManager[*websocket.Conn]()
	connections := session.NewConnectionManager[*websocket.Conn]()
	handler := New(Dependencies{
		Firebase:      FirebaseMock{},
		Store:         NewFakeStore(),
		Subscriptions: &subscriptions,
		Connections:   &connections,
		Origin:        allowedOrigin,
	})
	server := httptest.NewServer(handler)
	defer server.Close()

	for _, test := range []struct {
		name   string
		origin string
		status int
	}{
		{"allowed origin", allowedOrigin, http.StatusSwitchingProtocols},
		{"different scheme", "http://everyboard.example", http.StatusForbidden},
		{"same as request host", server.URL, http.StatusForbidden},
		{"missing origin", "", http.StatusForbidden},
	} {
		t.Run(test.name, func(t *testing.T) {
			headers := http.Header{}
			headers.Set("Sec-WebSocket-Protocol", tokenForUser("foo"))
			if test.origin != "" {
				headers.Set("Origin", test.origin)
			}
			// When a client attempts to upgrade with this Origin header
			c, status, err := dialWebSocket(t, server.URL, headers)
			if c != nil {
				defer func() { _ = c.CloseNow() }()
			}
			// Then the upgrade succeeds only for the allowed origin
			require.Equal(t, test.status, status)
			if test.status == http.StatusSwitchingProtocols {
				require.NoError(t, err)
				require.Equal(t, "Authorization", c.Subprotocol())
			} else {
				require.Error(t, err)
			}
		})
	}
}

func TestMalformedWebSocketMessage(t *testing.T) {
	// Given an established WebSocket connection
	stopServer, _, _ := PrepareServer(t)
	defer stopServer()
	client := EstablishWebSocketConnection(t, "foo")
	defer func() { _ = client.CloseNow() }()

	// When sending a malformed message
	sendRawMessage(t, client, `alq"`)

	// Then an unknown-message error should be returned
	expectMessage(t, client, `["Error",{"reason":"unknown-message"}]`)
}

func TestUnknownWebSocketMessage(t *testing.T) {
	// Given an established WebSocket connection
	stopServer, _, _ := PrepareServer(t)
	defer stopServer()
	client := EstablishWebSocketConnection(t, "foo")
	defer func() { _ = client.CloseNow() }()

	// When sending a message with an unknown tag
	sendRawMessage(t, client, `["Unknown"]`)

	// Then an unknown-message error should be returned
	expectMessage(t, client, `["Error",{"reason":"unknown-message"}]`)
}

func TestSubscribeToLobbyWebSocketMessage(t *testing.T) {
	// Given an established WebSocket connection
	stopServer, _, _ := PrepareServer(t)
	defer stopServer()
	client := EstablishWebSocketConnection(t, "foo")
	defer func() { _ = client.CloseNow() }()

	// When sending a SubscribeToLobby message
	sendRawMessage(t, client, `["SubscribeToLobby"]`)

	// Then an unknown-message error should be returned
	expectMessage(t, client, `["Error",{"reason":"unknown-message"}]`)
}

func TestInitialStateOnlySentToNewConnection(t *testing.T) {
	// Given a user with an established WebSocket connection that received its initial state
	stopServer, _, _ := PrepareServer(t)
	defer stopServer()

	dial := func() *websocket.Conn {
		headers := http.Header{}
		headers.Set("Sec-WebSocket-Protocol", tokenForUser("same-user"))
		c, statusCode, err := dialWebSocket(t, testWebSocketURL("/ws"), headers)
		require.NoError(t, err, "Dial failed")
		require.Equal(t, http.StatusSwitchingProtocols, statusCode, "expected websocket upgrade")
		return c
	}

	first := dial()
	defer func() { _ = first.CloseNow() }()
	expectMessage(t, first, `["CurrentGameUpdate",{"currentGame":null}]`)

	// When the same user establishes a second connection
	second := dial()
	defer func() { _ = second.CloseNow() }()

	// Then only the new connection should receive the initial state
	expectMessage(t, second, `["CurrentGameUpdate",{"currentGame":null}]`)

	ctx, cancel := context.WithTimeout(t.Context(), 200*time.Millisecond)
	defer cancel()
	_, msg, err := first.Read(ctx)
	require.ErrorIs(t, err, context.DeadlineExceeded, "first connection should stay open without another initial state")
	require.Nil(t, msg, "unexpected message on first connection")
}
