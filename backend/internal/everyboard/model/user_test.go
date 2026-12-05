package model

import (
	"testing"

	"github.com/stretchr/testify/assert"
)

func TestMarshalMinimalUser(t *testing.T) {
	original := MinimalUser{ID: "foo", Name: "bar"}
	json := `{"id":"foo","name":"bar"}`
	ExpectMarshallingToWork(t, original, json)
}

func TestMarshalMinimalBotUser(t *testing.T) {
	original := MinimalUser{ID: "bot", Name: "EveryBot", IsBot: true}
	json := `{"id":"bot","name":"EveryBot","isBot":true}`
	ExpectMarshallingToWork(t, original, json)
}

func TestMarshalCurrentGameWithoutOpponent(t *testing.T) {
	creator := MinimalUser{
		ID:   "foo",
		Name: "foo",
	}
	original := CurrentGame{
		// GameID is not part of the JSON
		GameID: 42,

		User:     creator,
		Creator:  PlayerInfo{User: creator},
		GameName: "Go",
		Opponent: nil,
		Role:     UserRolePlayer,
	}
	json := `{"id":"JgaEB","gameName":"Go","creator":{"user":{"id":"foo","name":"foo"},"elo":0,"botIdentifier":null},"opponent":null,"role":"Player"}`
	ExpectMarshallingToWork(t, original, json)
}

func TestMarshalCurrentGameWithOpponent(t *testing.T) {
	creator := MinimalUser{
		ID:   "foo",
		Name: "foo",
	}
	opponent := MinimalUser{
		ID:   "bar",
		Name: "bar",
	}
	original := CurrentGame{
		// GameID is not part of the JSON
		GameID: 42,

		User:     creator,
		Creator:  PlayerInfo{User: creator},
		Opponent: &PlayerInfo{User: opponent},
		GameName: "Go",
		Role:     UserRolePlayer,
	}
	json := `{"id":"JgaEB","gameName":"Go","creator":{"user":{"id":"foo","name":"foo"},"elo":0,"botIdentifier":null},"opponent":{"user":{"id":"bar","name":"bar"},"elo":0,"botIdentifier":null},"role":"Player"}`
	ExpectMarshallingToWork(t, original, json)
}

func TestMarshalCurrentGameWithBotIdentifiers(t *testing.T) {
	// Given a current game between two bots
	creator := MinimalUser{ID: "foo", Name: "foo", IsBot: true}
	opponent := MinimalUser{ID: "bar", Name: "bar", IsBot: true}
	original := CurrentGame{
		GameID:   42,
		User:     creator,
		Creator:  PlayerInfo{User: creator, Elo: 1200, BotIdentifier: &BotIdentifier{DisplayName: "Creator bot"}},
		Opponent: &PlayerInfo{User: opponent, Elo: 1300, BotIdentifier: &BotIdentifier{DisplayName: "Opponent bot"}},
		GameName: "Go",
		Role:     UserRolePlayer,
	}

	// When marshaling the current game
	json := `{"id":"JgaEB","gameName":"Go","creator":{"user":{"id":"foo","name":"foo","isBot":true},"elo":1200,"botIdentifier":{"displayName":"Creator bot","parameters":null}},"opponent":{"user":{"id":"bar","name":"bar","isBot":true},"elo":1300,"botIdentifier":{"displayName":"Opponent bot","parameters":null}},"role":"Player"}`

	// Then both bot identifiers should be included
	ExpectMarshallingToWork(t, original, json)
}

func TestNewCurrentGame(t *testing.T) {
	// Given a room with bot participants
	creatorBotIdentifier := &BotIdentifier{DisplayName: "Creator bot", Parameters: []byte(`{}`)}
	opponentBotIdentifier := &BotIdentifier{DisplayName: "Opponent bot", Parameters: []byte(`{}`)}
	creator := MinimalUser{ID: "creator", Name: "Creator", IsBot: true}
	opponent := MinimalUser{ID: "opponent", Name: "Opponent", IsBot: true}
	configRoom := &ConfigRoom{
		ID:       42,
		GameName: "P4",
		Creator: PlayerInfo{
			User:          creator,
			BotIdentifier: creatorBotIdentifier,
		},
		ChosenOpponent: &PlayerInfo{
			User:          opponent,
			BotIdentifier: opponentBotIdentifier,
		},
	}

	// When constructing the current game from the room
	currentGame := NewCurrentGame(configRoom, UserRolePlayer)

	// Then it carries the room ID, participants, and requested role
	assert.Equal(t, GameID(42), currentGame.GameID)
	assert.Equal(t, "P4", currentGame.GameName)
	assert.Equal(t, configRoom.Creator, currentGame.Creator)
	assert.Equal(t, configRoom.ChosenOpponent, currentGame.Opponent)
	assert.Equal(t, UserRolePlayer, currentGame.Role)

	// Given the same room without a chosen opponent
	configRoom.ChosenOpponent = nil
	// When constructing the creator’s current game
	currentGame = NewCurrentGame(configRoom, UserRoleCreator)
	// Then the current game has no opponent
	assert.Nil(t, currentGame.Opponent)
}
