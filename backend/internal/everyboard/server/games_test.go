package server

import (
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/EveryBoard/EveryBoard/internal/everyboard/model"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/store"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

type gameStoreStub struct {
	store.GameStore
	games []model.Game
	err   error
}

func (s gameStoreStub) ListGames() ([]model.Game, error) {
	return s.games, s.err
}

func TestGames(t *testing.T) {
	// Given a stored game and a frontend URL
	game := model.Game{
		GameID:    42,
		GameName:  "P4",
		Result:    model.ResultVictoryOfZero,
		Beginning: 123,
	}
	server := New("127.0.0.1:0", "https://everyboard.org/", http.NotFoundHandler(), gameStoreStub{
		games: []model.Game{game},
	})
	request := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/api/games", nil)
	recorder := httptest.NewRecorder()

	// When requesting the games endpoint
	server.Handler.ServeHTTP(recorder, request)

	// Then the response includes the game and its playable URL
	require.Equal(t, http.StatusOK, recorder.Code)
	assert.Equal(t, "application/json", recorder.Header().Get("Content-Type"))
	assert.JSONEq(t, `[{"gameName":"P4","playerZero":{"user":{"id":"","name":""},"elo":0,"botIdentifier":null},"playerOne":{"user":{"id":"","name":""},"elo":0,"botIdentifier":null},"result":"VictoryOfZero","beginning":123,"url":"https://everyboard.org/play/P4/JgaEB"}]`, recorder.Body.String())
}

func TestGamesEmptyListIsArray(t *testing.T) {
	// Given an empty game store
	server := New("127.0.0.1:0", "https://everyboard.org", http.NotFoundHandler(), gameStoreStub{})
	recorder := httptest.NewRecorder()

	// When requesting the games endpoint
	server.Handler.ServeHTTP(recorder, httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/api/games", nil))

	// Then the response contains an empty JSON array
	require.Equal(t, http.StatusOK, recorder.Code)
	assert.JSONEq(t, `[]`, recorder.Body.String())
}

func TestGamesErrors(t *testing.T) {
	t.Run("MethodNotAllowed", func(t *testing.T) {
		// Given a games endpoint that supports GET
		server := New("127.0.0.1:0", "*", http.NotFoundHandler(), gameStoreStub{})
		recorder := httptest.NewRecorder()
		request := httptest.NewRequestWithContext(t.Context(), http.MethodPost, "/api/games", nil)
		// When posting to the games endpoint
		server.Handler.ServeHTTP(recorder, request)
		// Then the response rejects POST and advertises GET
		assert.Equal(t, http.StatusMethodNotAllowed, recorder.Code)
		assert.Equal(t, http.MethodGet, recorder.Header().Get("Allow"))
	})

	t.Run("StoreFailure", func(t *testing.T) {
		// Given a game store that fails to list games
		server := New("127.0.0.1:0", "*", http.NotFoundHandler(), gameStoreStub{err: errors.New("failed")})
		recorder := httptest.NewRecorder()
		request := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/api/games", nil)
		// When requesting the game list
		server.Handler.ServeHTTP(recorder, request)
		// Then the endpoint returns an internal server error
		assert.Equal(t, http.StatusInternalServerError, recorder.Code)
	})
}
