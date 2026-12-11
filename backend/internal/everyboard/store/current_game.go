package store

import (
	"encoding/json"
	"errors"

	"github.com/EveryBoard/EveryBoard/internal/everyboard/apperror"
	"github.com/EveryBoard/EveryBoard/internal/everyboard/model"

	"gorm.io/gorm"
)

func (s *GORMStore) GetCurrentGame(user model.MinimalUser) (*model.CurrentGame, error) {
	var currentGame model.CurrentGame
	result := s.db.Model(&model.CurrentGame{}).Where("user_id = ?", user.ID).First(&currentGame)
	if result.RowsAffected == 0 {
		return nil, nil // No current game
	}
	// GORM can allocate the embedded opponent while scanning NULL columns.
	if currentGame.Opponent != nil && currentGame.Opponent.User.ID == "" {
		currentGame.Opponent = nil
	}
	return &currentGame, wrapError("GetCurrentGame", result.Error)
}

func (s *GORMStore) SetCurrentGame(currentGame *model.CurrentGame) error {
	result := s.db.Create(currentGame)
	if errors.Is(result.Error, gorm.ErrDuplicatedKey) {
		return apperror.ErrorAlreadySubscribed
	}
	return wrapError("SetCurrentGame", result.Error)
}

// UpdateCurrentGame updates the current game of an user. Different from SetCurrentGame which sets
// it initially, here we change e.g., the opponent displayed
func (s *GORMStore) UpdateCurrentGame(user model.MinimalUser, currentGame *model.CurrentGame) error {
	var opponentID any
	var opponentName any
	var opponentIsBot any
	var opponentElo any
	var opponentBotIdentifier any
	if currentGame.Opponent != nil {
		opponentID = currentGame.Opponent.User.ID
		opponentName = currentGame.Opponent.User.Name
		opponentIsBot = currentGame.Opponent.User.IsBot
		opponentElo = currentGame.Opponent.Elo
		identifier, err := serializeBotIdentifier(currentGame.Opponent.BotIdentifier)
		if err != nil {
			return err
		}
		opponentBotIdentifier = identifier
	}
	creatorBotIdentifier, err := serializeBotIdentifier(currentGame.Creator.BotIdentifier)
	if err != nil {
		return err
	}
	result := s.db.Model(&model.CurrentGame{}).Where("user_id = ?", user.ID).Updates(map[string]any{
		"user_name":               currentGame.User.Name,
		"user_is_bot":             currentGame.User.IsBot,
		"game_id":                 currentGame.GameID,
		"game_name":               currentGame.GameName,
		"creator_id":              currentGame.Creator.User.ID,
		"creator_name":            currentGame.Creator.User.Name,
		"creator_is_bot":          currentGame.Creator.User.IsBot,
		"creator_elo":             currentGame.Creator.Elo,
		"creator_bot_identifier":  creatorBotIdentifier,
		"opponent_id":             opponentID,
		"opponent_name":           opponentName,
		"opponent_is_bot":         opponentIsBot,
		"opponent_elo":            opponentElo,
		"opponent_bot_identifier": opponentBotIdentifier,
		"role":                    currentGame.Role,
	})
	return wrapError("UpdateCurrentGame", result.Error)
}

func serializeBotIdentifier(identifier *model.BotIdentifier) (any, error) {
	if identifier == nil {
		return nil, nil
	}
	serialized, err := json.Marshal(identifier)
	if err != nil {
		return nil, wrapError("serializeBotIdentifier", err)
	}
	return string(serialized), nil
}

func (s *GORMStore) RemoveCurrentGame(user model.MinimalUser) error {
	result := s.db.Model(&model.CurrentGame{}).Where("user_id = ?", user.ID).Delete(&model.CurrentGame{})
	return wrapError("RemoveCurrentGame", result.Error)
}

func (s *GORMStore) ApplyToObservers(gameID model.GameID, action func(model.MinimalUser) error) error {
	result := s.db.Model(&model.CurrentGame{}).Where("game_id = ? and role = 'Observer'", gameID)
	return wrapError("ApplyToObservers", applyToQueryResult(s.db, result, func(currentGame model.CurrentGame) error {
		return action(currentGame.User)
	}))
}
