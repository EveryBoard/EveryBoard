package ws

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/stretchr/testify/require"

	"github.com/EveryBoard/EveryBoard/internal/everyboard/handler"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/model"
	"github.com/coder/websocket"
)

func encodeID(t *testing.T, id model.GameID) string {
	encodedId, err := model.EncodeID(id)
	require.NoError(t, err, "cannot encode id")
	return encodedId
}
func b64(s string) string {
	return base64.RawStdEncoding.EncodeToString([]byte(s))
}

func tokenForUser(uid string) string {
	return fmt.Sprintf("Authorization, %s.%s.", b64("{}"), b64(fmt.Sprintf(`{"sub":"%s"}`, uid)))
}

func dialWebSocket(t *testing.T, url string, headers http.Header) (*websocket.Conn, int, error) {
	ctx, cancel := context.WithTimeout(t.Context(), 2*time.Second)
	defer cancel()
	var subprotocols []string
	if protocols := headers.Get("Sec-WebSocket-Protocol"); protocols != "" {
		for protocol := range strings.SplitSeq(protocols, ",") {
			subprotocols = append(subprotocols, strings.TrimSpace(protocol))
		}
	}
	connection, response, err := websocket.Dial(ctx, url, &websocket.DialOptions{
		HTTPHeader:   headers,
		Subprotocols: subprotocols,
	})
	if response == nil {
		return connection, 0, err
	}
	if response.Body != nil {
		_ = response.Body.Close()
	}
	return connection, response.StatusCode, err
}

func writeText(t *testing.T, c *websocket.Conn, data []byte) error {
	ctx, cancel := context.WithTimeout(t.Context(), time.Second)
	defer cancel()
	return c.Write(ctx, websocket.MessageText, data)
}

func EstablishWebSocketConnection(t *testing.T, uid string) *websocket.Conn {
	headers := http.Header{}
	headers.Set("Sec-WebSocket-Protocol", tokenForUser(uid))
	c, statusCode, err := dialWebSocket(t, testWebSocketURL("/ws"), headers)
	require.NoError(t, err, "Dial failed")

	require.Equal(t, http.StatusSwitchingProtocols, statusCode, "expected websocket upgrade")

	// We should always receive a first message (about our current game)
	ctx, cancel := context.WithTimeout(t.Context(), time.Second)
	defer cancel()
	_, _, err = c.Read(ctx)
	require.NoError(t, err, "failed to read initial state")

	return c
}

func sendRawMessage(t *testing.T, c *websocket.Conn, message string) {
	err := writeText(t, c, []byte(message))
	require.NoError(t, err, "WriteMessage failed")
	// Wait a bit to make sure the message was correctly sent and processed
	time.Sleep(100 * time.Millisecond)
}

func readMessage[T any](t *testing.T, c *websocket.Conn, tag string, name string) T {
	t.Helper()
	ctx, cancel := context.WithTimeout(t.Context(), time.Second)
	defer cancel()
	msgType, msg, err := c.Read(ctx)
	require.NoError(t, err, "failed to read message with tag %s", tag)
	require.Equal(t, websocket.MessageText, msgType, "invalid message type")

	var data []any
	err = json.Unmarshal(msg, &data)
	require.NoError(t, err, "failed to unmarshal")

	require.GreaterOrEqual(t, len(data), 2, "message should include tag and payload")

	gotTag, ok := data[0].(string)
	require.True(t, ok, "message tag should be a string")
	require.Equal(t, tag, gotTag, "invalid message tag")

	obj, ok := data[1].(map[string]any)
	require.True(t, ok, "message payload should be an object")

	val, ok := obj[name].(T)
	require.True(t, ok, "message payload should contain %s", name)

	return val
}

// Wait one second for a message, fail the test if nothing is received
func expectMessage(t *testing.T, c *websocket.Conn, expected string) {
	t.Helper()
	log.Printf("EXPECTED: %s", expected)
	ctx, cancel := context.WithTimeout(t.Context(), time.Second)
	defer cancel()
	msgType, msg, err := c.Read(ctx)
	require.NoError(t, err, "failed to read expected message %s", expected)
	require.Equal(t, expected, string(msg), "invalid message")
	require.Equal(t, websocket.MessageText, msgType, "invalid message type")
	log.Printf("GOT:      %s", expected)
}

func toJSON(t *testing.T, v any) string {
	b, err := json.Marshal(v)
	require.NoError(t, err, "failed to marshal")
	return string(b)
}

type ScenarioBuilder struct {
	t                *testing.T
	fakeStore        *FakeStore
	server           *TestServer
	cleanupFunctions []func()
	cleanupOnce      *sync.Once

	connections           map[string]*websocket.Conn
	users                 map[string]model.MinimalUser
	lobbySubscribers      []string
	configRoomSubscribers map[model.GameID][]string
	gameSubscribers       map[model.GameID][]string
	subscriptions         map[string]model.GameID
}

func NewScenarioBuilder(t *testing.T) ScenarioBuilder {
	handler.Now = func() int64 { return 42 }
	handler.NowFloat = func() float64 { return 42 }
	handler.RandBool = func() bool { return true }

	stopServer, fakeStore, server := PrepareServer(t)
	sb := ScenarioBuilder{
		t:                     t,
		fakeStore:             fakeStore,
		server:                server,
		cleanupFunctions:      []func(){stopServer},
		cleanupOnce:           &sync.Once{},
		connections:           make(map[string]*websocket.Conn),
		users:                 make(map[string]model.MinimalUser),
		lobbySubscribers:      []string{},
		configRoomSubscribers: make(map[model.GameID][]string),
		gameSubscribers:       make(map[model.GameID][]string),
		subscriptions:         make(map[string]model.GameID),
	}
	t.Cleanup(func() {
		sb.Cleanup()
	})
	return sb
}

func (sb ScenarioBuilder) Cleanup() {
	sb.cleanupOnce.Do(func() {
		for _, conn := range sb.connections {
			_ = conn.CloseNow()
		}
		for _, f := range sb.cleanupFunctions {
			f()
		}
	})
}

func (sb ScenarioBuilder) EstablishConnection(userId string) string {
	conn := EstablishWebSocketConnection(sb.t, userId)
	sb.connections[userId] = conn
	sb.users[userId] = model.MinimalUser{ID: userId, Name: userId}
	return userId
}

func (sb ScenarioBuilder) getUser(userId string) model.MinimalUser {
	user, ok := sb.users[userId]
	if !ok {
		require.FailNowf(sb.t, "missing user", "no user: %s", userId)
	}
	return user
}

func (sb ScenarioBuilder) getConnection(userId string) *websocket.Conn {
	conn, ok := sb.connections[userId]
	if !ok {
		require.FailNowf(sb.t, "missing connection", "no connection for: %s", userId)
	}
	return conn
}

func find(arr []string, value string) *int {
	for i, v := range arr {
		if v == value {
			return &i
		}
	}
	return nil
}

func (sb *ScenarioBuilder) removeLobbySubscription(userId string) {
	idx := find(sb.lobbySubscribers, userId)
	if idx == nil {
		require.FailNowf(sb.t, "missing subscriber", "cannot find subscriber: %s", userId)
	}
	sb.lobbySubscribers = append(sb.lobbySubscribers[0:*idx], sb.lobbySubscribers[*idx+1:]...)
}

func (sb ScenarioBuilder) isSubscribedToConfigRoom(userId string, gameId model.GameID) bool {
	idx := find(sb.configRoomSubscribers[gameId], userId)
	return idx != nil
}

func (sb ScenarioBuilder) removeConfigRoomSubscription(userId string, gameId model.GameID) {
	idx := find(sb.configRoomSubscribers[gameId], userId)
	if idx == nil {
		require.FailNowf(sb.t, "missing subscriber", "cannot find subscriber: %s", userId)
	}
	sb.configRoomSubscribers[gameId] = append(sb.configRoomSubscribers[gameId][0:*idx], sb.configRoomSubscribers[gameId][*idx+1:]...)
}

func (sb ScenarioBuilder) removeGameSubscription(userId string, gameId model.GameID) {
	idx := find(sb.gameSubscribers[gameId], userId)
	if idx == nil {
		require.FailNowf(sb.t, "missing subscriber", "cannot find subscriber: %s", userId)
	}
	sb.gameSubscribers[gameId] = append(sb.gameSubscribers[gameId][0:*idx], sb.gameSubscribers[gameId][*idx+1:]...)
}

func (sb ScenarioBuilder) getConfigRoomSubscribers(gameId model.GameID) []string {
	subscribers, ok := sb.configRoomSubscribers[gameId]
	if !ok {
		subscribers = []string{}
		sb.configRoomSubscribers[gameId] = subscribers
	}
	return subscribers
}

func (sb ScenarioBuilder) getGameSubscribers(gameId model.GameID) []string {
	subscribers, ok := sb.gameSubscribers[gameId]
	if !ok {
		subscribers = []string{}
		sb.gameSubscribers[gameId] = subscribers
	}
	return subscribers
}

func (sb ScenarioBuilder) getSubscribedGameId(userId string) model.GameID {
	subscription, ok := sb.subscriptions[userId]
	if !ok {
		require.FailNowf(sb.t, "missing subscription", "no subscription for %s", userId)
	}
	return subscription
}

func (sb ScenarioBuilder) subscribeConfigRoom(userId string, gameId model.GameID) {
	sb.subscriptions[userId] = gameId
	subscribers := sb.getConfigRoomSubscribers(gameId)
	sb.configRoomSubscribers[gameId] = append(subscribers, userId)
}

func (sb ScenarioBuilder) subscribeGame(userId string, gameId model.GameID) {
	sb.subscriptions[userId] = gameId
	subscribers := sb.getGameSubscribers(gameId)
	sb.gameSubscribers[gameId] = append(subscribers, userId)
}

func (sb ScenarioBuilder) getGame(gameId model.GameID) *model.Game {
	game := sb.fakeStore.GameForTest(gameId)
	if game == nil {
		require.FailNowf(sb.t, "missing game", "game does not exist: %d", gameId)
	}
	return game
}

func (sb *ScenarioBuilder) SubscribeLobby(userId string) {
	conn := sb.getConnection(userId)
	sendRawMessage(sb.t, conn, `["SubscribeLobby"]`)
	sb.subscriptions[userId] = model.GameIDLobby
	sb.lobbySubscribers = append(sb.lobbySubscribers, userId)
}

func (sb ScenarioBuilder) Create(userId string, gameName string) model.GameID {
	conn := sb.getConnection(userId)

	sendRawMessage(sb.t, conn, fmt.Sprintf(`["Create",{"gameName":"%s"}]`, gameName))

	gameIdStr := readMessage[string](sb.t, conn, "GameCreated", "gameId")
	gameId, err := model.DecodeID(gameIdStr)
	require.NoError(sb.t, err, "cannot decode id")

	currentGame := sb.fakeStore.CurrentGameForTest(userId)
	expectMessage(sb.t, conn, fmt.Sprintf(`["CurrentGameUpdate",{"currentGame":%s}]`, toJSON(sb.t, currentGame)))

	configRoom := sb.fakeStore.ConfigRoomForTest(gameId)
	configRoomJSON := toJSON(sb.t, configRoom)
	for _, subscriberId := range sb.getConfigRoomSubscribers(configRoom.ID) {
		expectMessage(sb.t, sb.getConnection(subscriberId), fmt.Sprintf(`["ConfigRoomUpdate",{"gameId":"%s","configRoom":%s}]`, gameIdStr, configRoomJSON))
	}
	for _, subscriberId := range sb.lobbySubscribers {
		expectMessage(sb.t, sb.getConnection(subscriberId), fmt.Sprintf(`["ConfigRoomUpdate",{"gameId":"%s","configRoom":%s}]`, gameIdStr, configRoomJSON))
	}
	return configRoom.ID
}

func (sb ScenarioBuilder) SubscribeConfigRoom(userId string, gameId model.GameID) {
	conn := sb.getConnection(userId)
	encodedGameId := encodeID(sb.t, gameId)

	sendRawMessage(sb.t, conn, fmt.Sprintf(`["SubscribeConfigRoom", {"gameId":"%s"}]`, encodedGameId))

	// After sendMessage, fakeStore has the new candidate and currentGame (if not creator)
	configRoom := sb.fakeStore.ConfigRoomForTest(gameId)

	expectMessage(sb.t, conn, fmt.Sprintf(`["ConfigRoomUpdate",{"gameId":"%s","configRoom":%s}]`, encodedGameId, toJSON(sb.t, configRoom)))

	// Add userId to our local subscriber list BEFORE checking who receives CandidateJoined,
	// because the server subscribes the user before broadcasting CandidateJoined
	sb.subscribeConfigRoom(userId, gameId)

	user := sb.getUser(userId)
	if userId != configRoom.Creator.User.ID {
		// All configRoom subscribers (including the new one) see CandidateJoined
		for _, subscriber := range sb.getConfigRoomSubscribers(configRoom.ID) {
			expectMessage(sb.t, sb.getConnection(subscriber),
				fmt.Sprintf(
					`["CandidateJoined",{"candidate":{"user":%s,"elo":0,"botIdentifier":null}}]`,
					toJSON(sb.t, user),
				))
		}
		// The new subscriber receives their CurrentGameUpdate
		currentGame := sb.fakeStore.CurrentGameForTest(userId)
		expectMessage(sb.t, conn, fmt.Sprintf(`["CurrentGameUpdate",{"currentGame":%s}]`, toJSON(sb.t, currentGame)))
	}
}

func (sb ScenarioBuilder) SubscribeGame(userId string, gameId model.GameID) {
	conn := sb.getConnection(userId)
	game := sb.getGame(gameId)

	encodedGameId := encodeID(sb.t, gameId)
	sendRawMessage(sb.t, conn, fmt.Sprintf(`["SubscribeGame",{"gameId":"%s"}]`, encodedGameId))

	sb.subscribeGame(userId, gameId)

	isObserver := game.PlayerZero.User.ID != userId && game.PlayerOne.User.ID != userId
	if isObserver {
		currentGame := sb.fakeStore.CurrentGameForTest(userId)
		expectMessage(sb.t, conn, fmt.Sprintf(`["CurrentGameUpdate",{"currentGame":%s}]`, toJSON(sb.t, currentGame)))
	}
	expectMessage(sb.t, conn, fmt.Sprintf(`["GameUpdate",{"game":%s}]`, toJSON(sb.t, game)))

	events := sb.fakeStore.EventsForTest(gameId)
	for _, event := range events {
		expectMessage(sb.t, conn, fmt.Sprintf(`["GameEvent",{"event":%s,"serverTime":42}]`, toJSON(sb.t, event)))
	}
	syncEvent := model.GameEvent{
		Timestamp: 42,
		User:      sb.getUser(userId),
		Data:      model.EventDataSync,
	}
	expectMessage(sb.t, conn, fmt.Sprintf(`["GameEvent",{"event":%s,"serverTime":42}]`, toJSON(sb.t, syncEvent)))
}

func (sb ScenarioBuilder) Unsubscribe(userId string) {
	conn := sb.getConnection(userId)

	subscription, ok := sb.subscriptions[userId]
	if !ok {
		require.FailNow(sb.t, "cannot unsubscribe not subscribed user")
	}

	delete(sb.subscriptions, userId)

	if subscription == model.GameIDLobby {
		sb.removeLobbySubscription(userId)
	} else if sb.isSubscribedToConfigRoom(userId, subscription) {
		sb.removeConfigRoomSubscription(userId, subscription)
	} else {
		sb.removeGameSubscription(userId, subscription)
	}
	sendRawMessage(sb.t, conn, `["Unsubscribe"]`)
}

func (sb ScenarioBuilder) SelectOpponent(creator string, opponent string) {
	gameId := sb.getSubscribedGameId(creator)
	connCreator := sb.getConnection(creator)
	userOpponent := sb.getUser(opponent)

	sendRawMessage(sb.t, connCreator,
		fmt.Sprintf(`["SelectOpponent",{"opponent":%s}]`, toJSON(sb.t, userOpponent)))

	// After sendMessage, fakeStore has updated configRoom and currentGames
	configRoom := sb.fakeStore.ConfigRoomForTest(gameId)
	currentGameCreator := sb.fakeStore.CurrentGameForTest(creator)
	currentGameOpponent := sb.fakeStore.CurrentGameForTest(opponent)

	expectMessage(sb.t, connCreator,
		fmt.Sprintf(`["CurrentGameUpdate",{"currentGame":%s}]`, toJSON(sb.t, currentGameCreator)))
	expectMessage(sb.t, sb.getConnection(opponent),
		fmt.Sprintf(`["CurrentGameUpdate",{"currentGame":%s}]`, toJSON(sb.t, currentGameOpponent)))

	encodedGameId := encodeID(sb.t, gameId)
	configRoomJSON := toJSON(sb.t, configRoom)
	for _, subscriber := range sb.getConfigRoomSubscribers(configRoom.ID) {
		expectMessage(sb.t, sb.getConnection(subscriber),
			fmt.Sprintf(`["ConfigRoomUpdate",{"gameId":"%s","configRoom":%s}]`, encodedGameId, configRoomJSON))
	}
}

func (sb ScenarioBuilder) ProposeConfig(userId string, proposal model.ConfigProposal) {
	connPlayer := sb.getConnection(userId)
	gameId := sb.getSubscribedGameId(userId)

	sendRawMessage(sb.t, connPlayer,
		fmt.Sprintf(`["ProposeConfig",{"config":%s}]`, toJSON(sb.t, proposal)))

	// After sendMessage, fakeStore has the updated configRoom
	configRoom := sb.fakeStore.ConfigRoomForTest(gameId)
	encodedGameId := encodeID(sb.t, gameId)
	configRoomJSON := toJSON(sb.t, configRoom)
	for _, subscriber := range sb.getConfigRoomSubscribers(configRoom.ID) {
		expectMessage(sb.t, sb.getConnection(subscriber),
			fmt.Sprintf(`["ConfigRoomUpdate",{"gameId":"%s","configRoom":%s}]`, encodedGameId, configRoomJSON))
	}
}

func (sb ScenarioBuilder) ReviewConfig(userId string) {
	connPlayer := sb.getConnection(userId)
	gameId := sb.getSubscribedGameId(userId)

	sendRawMessage(sb.t, connPlayer, `["ReviewConfig"]`)

	configRoom := sb.fakeStore.ConfigRoomForTest(gameId)
	encodedGameId := encodeID(sb.t, gameId)
	configRoomJSON := toJSON(sb.t, configRoom)
	for _, subscriber := range sb.getConfigRoomSubscribers(configRoom.ID) {
		expectMessage(sb.t, sb.getConnection(subscriber),
			fmt.Sprintf(`["ConfigRoomUpdate",{"gameId":"%s","configRoom":%s}]`, encodedGameId, configRoomJSON))
	}
}

func (sb ScenarioBuilder) AcceptConfig(userId string) {
	gameId := sb.getSubscribedGameId(userId)
	configRoom := sb.fakeStore.ConfigRoomForTest(gameId)
	userCreator := configRoom.Creator.User
	userOpponent := configRoom.ChosenOpponent.User

	sendRawMessage(sb.t, sb.getConnection(userId), `["AcceptConfig"]`)

	// After sendMessage, fakeStore has: configRoom.Status=Started, game created, events added, currentGames updated
	currentGameCreator := sb.fakeStore.CurrentGameForTest(userCreator.ID)
	currentGameOpponent := sb.fakeStore.CurrentGameForTest(userOpponent.ID)
	configRoom = sb.fakeStore.ConfigRoomForTest(gameId)

	expectMessage(sb.t, sb.getConnection(userCreator.ID), fmt.Sprintf(`["CurrentGameUpdate",{"currentGame":%s}]`, toJSON(sb.t, currentGameCreator)))
	expectMessage(sb.t, sb.getConnection(userOpponent.ID), fmt.Sprintf(`["CurrentGameUpdate",{"currentGame":%s}]`, toJSON(sb.t, currentGameOpponent)))

	encodedGameId := encodeID(sb.t, gameId)
	configRoomJSON := toJSON(sb.t, configRoom)
	for _, subscriber := range sb.getConfigRoomSubscribers(configRoom.ID) {
		expectMessage(sb.t, sb.getConnection(subscriber),
			fmt.Sprintf(`["ConfigRoomUpdate",{"gameId":"%s","configRoom":%s}]`, encodedGameId, configRoomJSON))
	}
}

func (sb ScenarioBuilder) doEvent(userId string, eventStr string) {
	conn := sb.getConnection(userId)
	gameId := sb.getSubscribedGameId(userId)

	eventsBefore := len(sb.fakeStore.EventsForTest(gameId))
	sendRawMessage(sb.t, conn, eventStr)

	events := sb.fakeStore.EventsForTest(gameId)
	if len(events) == eventsBefore {
		require.FailNowf(sb.t, "missing event", "doEvent did not result in a new event when doing event %s", eventStr)
	}
	event := events[eventsBefore]
	eventJSON := toJSON(sb.t, &event)
	for _, subscriber := range sb.gameSubscribers[gameId] {
		expectMessage(sb.t, sb.getConnection(subscriber), fmt.Sprintf(`["GameEvent",{"event":%s,"serverTime":42}]`, eventJSON))
	}
}

func (sb ScenarioBuilder) Move(userId string, move json.RawMessage) {
	sb.doEvent(userId, fmt.Sprintf(`["Move",{"move":%s}]`, toJSON(sb.t, move)))
}

func (sb ScenarioBuilder) ProposeDraw(userId string) {
	sb.doEvent(userId, `["Propose",{"proposition":"Draw"}]`)
}

func (sb ScenarioBuilder) RejectDraw(userId string) {
	sb.doEvent(userId, `["Reject",{"proposition":"Draw"}]`)
}

func (sb ScenarioBuilder) AddTime(userId string) {
	sb.doEvent(userId, `["AddTime",{"kind":"Move"}]`)
}

func (sb ScenarioBuilder) endGameMessageExpectations(gameId model.GameID, endGameEvent model.GameEvent) {
	game := sb.fakeStore.GameForTest(gameId)
	// CurrentGameUpdate(null) for each subscriber (in the order the server sends them: playerZero, playerOne, observers)
	for _, subscriber := range sb.gameSubscribers[gameId] {
		expectMessage(sb.t, sb.getConnection(subscriber), `["CurrentGameUpdate",{"currentGame":null}]`)
	}
	gameJSON := toJSON(sb.t, game)
	endGameJSON := toJSON(sb.t, &endGameEvent)
	for _, subscriber := range sb.gameSubscribers[gameId] {
		conn := sb.getConnection(subscriber)
		expectMessage(sb.t, conn, fmt.Sprintf(`["GameUpdate",{"game":%s}]`, gameJSON))
		expectMessage(sb.t, conn, fmt.Sprintf(`["GameEvent",{"event":%s,"serverTime":42}]`, endGameJSON))
	}
}

func (sb ScenarioBuilder) AcceptDraw(userId string) {
	gameId := sb.getSubscribedGameId(userId)
	eventsBefore := len(sb.fakeStore.EventsForTest(gameId))

	sendRawMessage(sb.t, sb.getConnection(userId), `["Accept",{"proposition":"Draw"}]`)

	events := sb.fakeStore.EventsForTest(gameId)
	acceptEvent := events[eventsBefore]
	endGameEvent := events[eventsBefore+1]

	// First the accept event is broadcast
	acceptJSON := toJSON(sb.t, &acceptEvent)
	for _, subscriber := range sb.gameSubscribers[gameId] {
		expectMessage(sb.t, sb.getConnection(subscriber), fmt.Sprintf(`["GameEvent",{"event":%s,"serverTime":42}]`, acceptJSON))
	}

	// Then end game messages
	sb.endGameMessageExpectations(gameId, endGameEvent)
}

func (sb ScenarioBuilder) endGame(userId string, message string) {
	gameId := sb.getSubscribedGameId(userId)
	eventsBefore := len(sb.fakeStore.EventsForTest(gameId))

	sendRawMessage(sb.t, sb.getConnection(userId), message)

	events := sb.fakeStore.EventsForTest(gameId)
	endGameEvent := events[eventsBefore]

	sb.endGameMessageExpectations(gameId, endGameEvent)
}

func (sb ScenarioBuilder) Resign(userId string) {
	sb.endGame(userId, `["Resign"]`)
}

func (sb ScenarioBuilder) NotifyTimeout(notifier string) {
	sb.endGame(notifier, `["NotifyTimeout",{"timeoutedPlayer":1}]`)
}

func (sb ScenarioBuilder) EndGame(userId string, winner int) {
	sb.endGame(userId, fmt.Sprintf(`["EndGame",{"winner":%d}]`, winner))
}

func (sb ScenarioBuilder) ProposeRematch(userId string) {
	sb.doEvent(userId, `["Propose",{"proposition":"Rematch"}]`)
}

func (sb ScenarioBuilder) AcceptRematch(userId string) model.GameID {
	creator := sb.getUser(userId)
	gameId := sb.getSubscribedGameId(userId)

	// Peek at what the rematch ID will be
	rematchId := sb.fakeStore.PeekNextID()

	eventsBefore := len(sb.fakeStore.EventsForTest(gameId))

	sendRawMessage(sb.t, sb.getConnection(userId), `["Accept", {"proposition":"Rematch"}]`)

	// After sendMessage:
	// - rematch configRoom created (rematchId)
	// - rematch game created
	// - currentGames for both players updated to rematch game
	// - StartGame event added to rematch game
	// - AcceptRematch event added to current game

	_ = rematchId
	_ = eventsBefore

	currentGameCreator := sb.fakeStore.CurrentGameForTest(creator.ID)

	// Find the opponent from the rematch game
	var opponentId string
	rematchGame := sb.fakeStore.GameForTest(rematchId)
	if rematchGame.PlayerZero.User.ID == creator.ID {
		opponentId = rematchGame.PlayerOne.User.ID
	} else {
		opponentId = rematchGame.PlayerZero.User.ID
	}
	currentGameOpponent := sb.fakeStore.CurrentGameForTest(opponentId)

	expectMessage(sb.t, sb.getConnection(creator.ID),
		fmt.Sprintf(`["CurrentGameUpdate",{"currentGame":%s}]`, toJSON(sb.t, currentGameCreator)))
	expectMessage(sb.t, sb.getConnection(opponentId),
		fmt.Sprintf(`["CurrentGameUpdate",{"currentGame":%s}]`, toJSON(sb.t, currentGameOpponent)))

	// The accept rematch event in the current game
	events := sb.fakeStore.EventsForTest(gameId)
	acceptRematchEvent := events[len(events)-1]
	acceptRematchJSON := toJSON(sb.t, &acceptRematchEvent)
	expectMessage(sb.t, sb.getConnection(creator.ID),
		fmt.Sprintf(`["GameEvent",{"event":%s,"serverTime":42}]`, acceptRematchJSON))
	expectMessage(sb.t, sb.getConnection(opponentId),
		fmt.Sprintf(`["GameEvent",{"event":%s,"serverTime":42}]`, acceptRematchJSON))

	return rematchId
}

func readWithTimeout(t *testing.T, c *websocket.Conn) []byte {
	t.Helper()
	ctx, cancel := context.WithTimeout(t.Context(), 2*time.Second)
	defer cancel()
	_, msg, err := c.Read(ctx)
	if err != nil {
		t.Logf("ReadMessage failed (might be expected): %v", err)
		return nil
	}
	return msg
}
