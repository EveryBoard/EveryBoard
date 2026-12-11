package handler

import (
	"encoding/json"
	"errors"
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/EveryBoard/EveryBoard/internal/everyboard/apperror"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/model"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/session"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/store"
	"github.com/coder/websocket"
	"gorm.io/driver/sqlite"
)

func TestSubscribeConfigRoomPayload(t *testing.T) {
	gameIDJSON, err := model.GameID(42).MarshalJSON()
	require.NoError(t, err)

	tests := []struct {
		name                  string
		messageData           map[string]json.RawMessage
		expectedBotIdentifier *model.BotIdentifier
		expectedError         error
	}{
		{
			name:                  "OmittedBotIdentifierIsNil",
			messageData:           map[string]json.RawMessage{"gameId": gameIDJSON},
			expectedBotIdentifier: nil,
			expectedError:         nil,
		},
		{
			name: "ExplicitNullBotIdentifierIsNil",
			messageData: map[string]json.RawMessage{
				"gameId":        gameIDJSON,
				"botIdentifier": json.RawMessage(`null`),
			},
			expectedBotIdentifier: nil,
			expectedError:         nil,
		},
		{
			name: "ValidBotIdentifierIsDecoded",
			messageData: map[string]json.RawMessage{
				"gameId": gameIDJSON,
				"botIdentifier": json.RawMessage(
					`{"displayName":"Perfect P4","parameters":{"version":"1.0"}}`,
				),
			},
			expectedBotIdentifier: &model.BotIdentifier{
				DisplayName: "Perfect P4",
				Parameters:  json.RawMessage(`{"version":"1.0"}`),
			},
			expectedError: nil,
		},
		{
			name: "MalformedBotIdentifierIsRejected",
			messageData: map[string]json.RawMessage{
				"gameId":        gameIDJSON,
				"botIdentifier": json.RawMessage(`{"displayName":42,"parameters":{}}`),
			},
			expectedBotIdentifier: nil,
			expectedError:         apperror.ErrorInvalidData,
		},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			// Given message data with an optional bot identifier
			actual := subscribeConfigRoomPayload{
				GameID:        0,
				BotIdentifier: nil,
			}

			// When decoding the subscription payload
			err := withMessagePayload(test.messageData, func(payload subscribeConfigRoomPayload) error {
				actual = payload
				return nil
			})

			// Then the identifier should be decoded or rejected as expected
			assert.Equal(t, test.expectedError, err)
			if test.expectedError == nil {
				assert.Equal(t, model.GameID(42), actual.GameID)
				assert.Equal(t, test.expectedBotIdentifier, actual.BotIdentifier)
			}
		})
	}
}

func newTestHandler(
	t *testing.T,
	user model.MinimalUser,
) (Handler, *store.GORMStore) {
	t.Helper()
	database, err := store.InitDatabase(sqlite.Open(":memory:"))
	require.NoError(t, err, "cannot initialize database")
	subs := session.NewSubscriptionManager[*websocket.Conn]()
	connections := session.NewConnectionManager[*websocket.Conn]()
	return Handler{
		connection:    &websocket.Conn{},
		user:          user,
		store:         database,
		connections:   &connections,
		subscriptions: &subs,
	}, database
}

func TestHandleCreateGamePersistsBotIdentifier(t *testing.T) {
	// Given a bot handler and a bot identifier
	bot := model.MinimalUser{ID: "bot", Name: "bot", IsBot: true}
	h, database := newTestHandler(t, bot)
	botIdentifier := &model.BotIdentifier{
		DisplayName: "Perfect P4",
		Parameters:  json.RawMessage(`{"version":1}`),
	}

	// When the bot creates a game and subscribes without redeclaring its identifier
	err := h.handleCreateGame("P4", botIdentifier)
	require.NoError(t, err, "bot should be allowed to create a game")
	var persistedRooms []model.ConfigRoom
	err = database.ApplyToConfigRooms(func(configRoom model.ConfigRoom) error {
		persistedRooms = append(persistedRooms, configRoom)
		return nil
	})
	require.NoError(t, err, "cannot retrieve config rooms")
	require.Len(t, persistedRooms, 1)
	roomID := persistedRooms[0].ID
	err = h.handleSubscribeConfigRoom(roomID, nil)
	require.NoError(t, err, "bot creator should be allowed to subscribe without an identifier")

	// An existing client can still send an identifier when subscribing.
	h.subscriptions.Unsubscribe(h.connection)
	err = h.handleSubscribeConfigRoom(roomID, &model.BotIdentifier{DisplayName: "Different bot"})
	require.NoError(t, err, "bot creator should be allowed to subscribe with a redundant identifier")

	// Then the creator bot identifier should be persisted
	room, err := database.GetConfigRoom(roomID)
	require.NoError(t, err, "cannot retrieve config room")
	require.NotNil(t, room)
	assert.Equal(t, botIdentifier, room.Creator.BotIdentifier)
	currentGame, err := database.GetCurrentGame(bot)
	require.NoError(t, err, "cannot retrieve bot current game")
	require.NotNil(t, currentGame)
	assert.Equal(t, botIdentifier, currentGame.Creator.BotIdentifier)
}

func TestHandleSubscribeConfigRoomPersistsBotIdentifier(t *testing.T) {
	// Given a config room and a bot candidate
	bot := model.MinimalUser{ID: "bot", Name: "bot", IsBot: true}
	h, database := newTestHandler(t, bot)
	creator := model.MinimalUser{ID: "creator", Name: "creator", IsBot: false}
	configRoom, err := database.CreateConfigRoom(creator, "P4", nil)
	require.NoError(t, err, "cannot create config room")
	botIdentifier := &model.BotIdentifier{
		DisplayName: "Perfect P4",
		Parameters:  json.RawMessage(`{"version":1}`),
	}

	// When the bot subscribes as a candidate
	err = h.handleSubscribeConfigRoom(configRoom.ID, botIdentifier)
	require.NoError(t, err, "bot should be allowed to subscribe")
	var persistedCandidates []model.Candidate
	err = database.ApplyToCandidates(configRoom.ID, func(candidate model.Candidate) error {
		persistedCandidates = append(persistedCandidates, candidate)
		return nil
	})
	require.NoError(t, err, "cannot retrieve candidates")

	// Then the candidate bot identifier should be persisted
	require.Len(t, persistedCandidates, 1)
	assert.Equal(t, botIdentifier, persistedCandidates[0].PlayerInfo.BotIdentifier)
	currentGame, err := database.GetCurrentGame(bot)
	require.NoError(t, err, "cannot retrieve bot current game")
	require.NotNil(t, currentGame)
	assert.Nil(t, currentGame.Creator.BotIdentifier)
}

func TestHandleBotIdentifierValidation(t *testing.T) {
	botIdentifier := &model.BotIdentifier{
		DisplayName: "Perfect P4",
		Parameters:  json.RawMessage(`{"version":1}`),
	}
	tests := []struct {
		name          string
		user          model.MinimalUser
		botIdentifier *model.BotIdentifier
	}{
		{
			name:          "BotWithoutIdentifier",
			user:          model.MinimalUser{ID: "bot", Name: "bot", IsBot: true},
			botIdentifier: nil,
		},
		{
			name:          "HumanWithIdentifier",
			user:          model.MinimalUser{ID: "human", Name: "human", IsBot: false},
			botIdentifier: botIdentifier,
		},
		{
			name: "BotWithEmptyDisplayName",
			user: model.MinimalUser{ID: "bot", Name: "bot", IsBot: true},
			botIdentifier: &model.BotIdentifier{
				DisplayName: "",
			},
		},
		{
			name: "BotWithWhitespaceOnlyDisplayName",
			user: model.MinimalUser{ID: "bot", Name: "bot", IsBot: true},
			botIdentifier: &model.BotIdentifier{
				DisplayName: " \t\n",
			},
		},
		{
			name: "BotWithTooLongDisplayName",
			user: model.MinimalUser{ID: "bot", Name: "bot", IsBot: true},
			botIdentifier: &model.BotIdentifier{
				DisplayName: strings.Repeat("a", model.MaxBotDisplayNameLength+1),
			},
		},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			// Given a handler whose user and bot identifier do not match
			h, database := newTestHandler(t, test.user)

			// When the user tries to create a game or subscribe to a config room
			createErr := h.handleCreateGame("P4", test.botIdentifier)
			room, err := database.CreateConfigRoom(model.MinimalUser{ID: "creator", Name: "creator"}, "P4", nil)
			require.NoError(t, err, "cannot create room for candidate subscription")
			subscribeErr := h.handleSubscribeConfigRoom(room.ID, test.botIdentifier)

			// Then the declaration should be rejected
			assert.Equal(t, apperror.ErrorInvalidData, createErr)
			assert.Equal(t, apperror.ErrorInvalidData, subscribeErr)
			assert.False(t, h.subscriptions.IsSubscribed(test.user.ID))
			currentGame, err := database.GetCurrentGame(test.user)
			require.NoError(t, err, "cannot get current game")
			assert.Nil(t, currentGame)
			rooms := 0
			err = database.ApplyToConfigRooms(func(model.ConfigRoom) error {
				rooms++
				return nil
			})
			require.NoError(t, err, "cannot retrieve config rooms")
			assert.Equal(t, 1, rooms)
		})
	}
}

func TestHandleBotIdentifierAcceptsMaximumDisplayNameLength(t *testing.T) {
	// Given a bot identifier whose display name is exactly the maximum length, including multibyte characters
	h, _ := newTestHandler(t, model.MinimalUser{ID: "bot", Name: "bot", IsBot: true})
	botIdentifier := &model.BotIdentifier{
		DisplayName: strings.Repeat("é", model.MaxBotDisplayNameLength),
	}

	// When validating the bot identifier
	err := h.validateBotIdentifier(botIdentifier)

	// Then it should be accepted
	require.NoError(t, err)
}

type failingAddCandidateStore struct {
	store.Store
}

func (f failingAddCandidateStore) Transaction(action func(store.Store) error) error {
	return action(f)
}

func (f failingAddCandidateStore) AddCandidate(
	_ model.GameID,
	_ model.MinimalUser,
	_ float64,
	_ *model.BotIdentifier,
) error {
	return errors.New("cannot persist candidate")
}

func TestHandleSubscribeConfigRoomRollsBackSubscriptionWhenCandidatePersistenceFails(t *testing.T) {
	// Given a bot joining a room whose store cannot persist candidates
	bot := model.MinimalUser{ID: "bot", Name: "bot", IsBot: true}
	h, database := newTestHandler(t, bot)
	creator := model.MinimalUser{ID: "creator", Name: "creator"}
	configRoom, err := database.CreateConfigRoom(creator, "P4", nil)
	require.NoError(t, err, "cannot create config room")
	h.store = failingAddCandidateStore{Store: database}
	botIdentifier := &model.BotIdentifier{
		DisplayName: "Perfect P4",
		Parameters:  json.RawMessage(`{"version":1}`),
	}

	// When candidate persistence fails during subscription
	err = h.handleSubscribeConfigRoom(configRoom.ID, botIdentifier)

	// Then no subscription or participant state should remain
	require.ErrorContains(t, err, "cannot persist candidate")
	assert.False(t, h.subscriptions.IsSubscribed(bot.ID))
	currentGame, getCurrentGameErr := database.GetCurrentGame(bot)
	require.NoError(t, getCurrentGameErr, "cannot get current game")
	assert.Nil(t, currentGame)
	var candidates []model.Candidate
	applyErr := database.ApplyToCandidates(configRoom.ID, func(candidate model.Candidate) error {
		candidates = append(candidates, candidate)
		return nil
	})
	require.NoError(t, applyErr, "cannot retrieve candidates")
	assert.Empty(t, candidates)
}

func TestHandlersDirectEdgeCases(t *testing.T) {
	user := model.MinimalUser{ID: "user1", Name: "user1"}

	t.Run("HandleUnsubscribeNotSubscribed", func(t *testing.T) {
		// Given a handler where we did not subscribe
		h, _ := newTestHandler(t, user)
		// When calling unsubscribe
		err := h.unsubscribe()
		// Then it should not result in an error
		assert.NoError(t, err, "unexpected error")
	})

	t.Run("HandleSubscribeGameDoesNotExist", func(t *testing.T) {
		// Given a handler
		h, _ := newTestHandler(t, user)
		// When we subscribe to a non existing game
		err := h.handleSubscribeGame(model.GameID(999))
		// Then it should fail
		assert.Equal(t, apperror.ErrorGameDoesNotExist, err, "expected ErrorGameDoesNotExist")
	})

	t.Run("HandleSubscribeLobby", func(t *testing.T) {
		// Given a handler
		h, _ := newTestHandler(t, user)
		// When we subscribe to the lobby
		err := h.handleSubscribeLobby()
		// Then it should succeed
		assert.NoError(t, err, "unexpected error")
	})

	t.Run("HandleCreateAlreadyInGame", func(t *testing.T) {
		h, database := newTestHandler(t, user)
		require.NoError(t, database.SetCurrentGame(&model.CurrentGame{User: user, GameID: 1}))
		err := h.handleWithoutErrorSend("Create", map[string]json.RawMessage{"gameName": json.RawMessage(`"test"`)})
		assert.Equal(t, apperror.ErrorAlreadySubscribed, err, "expected ErrorAlreadySubscribed")
	})

	t.Run("HandleSelectOpponentNotSubscribed", func(t *testing.T) {
		h, _ := newTestHandler(t, user)
		err := h.handleWithoutErrorSend("SelectOpponent", map[string]json.RawMessage{"opponent": json.RawMessage(`{"id":"other"}`)})
		assert.Equal(t, apperror.ErrorNotSubscribed, err, "expected ErrorNotSubscribed")
	})
}

func TestUnsubscribeDirect(t *testing.T) {
	user := model.MinimalUser{ID: "user1", Name: "user1"}
	h, _ := newTestHandler(t, user)

	t.Run("Lobby", func(t *testing.T) {
		h.subscriptions.Subscribe(h.connection, user.ID, model.GameIDLobby, session.SubscriptionToLobby)
		err := h.unsubscribe()
		assert.NoError(t, err, "unexpected error")
	})
}
