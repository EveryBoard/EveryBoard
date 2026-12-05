package store

import (
	"testing"

	"github.com/EveryBoard/EveryBoard/internal/everyboard/model"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

func TestMigrateCurrentGamePreservesPlayerInfo(t *testing.T) {
	// Given a current-game row whose schema predates participant Elo
	store, err := InitDatabase(sqlite.Open(":memory:"))
	require.NoError(t, err)
	db := store.DB()
	require.NoError(t, db.Exec("ALTER TABLE current_games DROP COLUMN creator_elo").Error)
	require.NoError(t, db.Exec("ALTER TABLE current_games DROP COLUMN opponent_elo").Error)
	require.NoError(t, db.Exec(`INSERT INTO current_games
		(user_id, user_name, user_is_bot, game_id, game_name, creator_id, creator_name, creator_is_bot,
		 creator_bot_identifier, opponent_id, opponent_name, opponent_is_bot, role)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		"bot", "Bot", true, 42, "Go", "bot", "Bot", true,
		`{"displayName":"Go bot","parameters":null}`, "opponent", "Opponent", false, model.UserRolePlayer).Error)

	// When migrating to the current schema
	require.NoError(t, db.AutoMigrate(&model.CurrentGame{}))
	// Then both participants still load and their missing Elo values read as zero
	currentGame, err := store.GetCurrentGame(model.MinimalUser{ID: "bot"})
	require.NoError(t, err)
	require.NotNil(t, currentGame)
	assert.Equal(t, model.PlayerInfo{
		User:          model.MinimalUser{ID: "bot", Name: "Bot", IsBot: true},
		BotIdentifier: &model.BotIdentifier{DisplayName: "Go bot", Parameters: []byte("null")},
	}, currentGame.Creator)
	assert.Equal(t, &model.PlayerInfo{
		User: model.MinimalUser{ID: "opponent", Name: "Opponent"},
	}, currentGame.Opponent)
}

type legacyCandidate struct {
	ID       uint64 `gorm:"primaryKey"`
	GameID   model.GameID
	UserID   string
	UserName string
	Elo      float64 `gorm:"not null"`
}

func (legacyCandidate) TableName() string {
	return "candidates"
}

func TestMigrateCandidatesRemovesLegacyColumns(t *testing.T) {
	db, err := gorm.Open(sqlite.Open(":memory:"), &gorm.Config{})
	require.NoError(t, err, "cannot initialize legacy db")
	testMigrateCandidatesRemovesLegacyColumns(t, db)
}

func TestPostgresMigrateCandidatesRemovesLegacyColumns(t *testing.T) {
	db, err := gorm.Open(postgresTestDialector(t), &gorm.Config{})
	require.NoError(t, err, "cannot initialize legacy postgres db")
	t.Cleanup(func() {
		sqlDB, dbErr := db.DB()
		require.NoError(t, dbErr, "cannot access postgres test connection")
		require.NoError(t, sqlDB.Close(), "cannot close postgres test connection")
	})
	testMigrateCandidatesRemovesLegacyColumns(t, db)
}

func testMigrateCandidatesRemovesLegacyColumns(t *testing.T, db *gorm.DB) {
	t.Helper()
	require.NoError(t, db.AutoMigrate(&legacyCandidate{}), "cannot create legacy candidates table")
	require.NoError(t, db.Create(&legacyCandidate{
		GameID:   12,
		UserID:   "foo",
		UserName: "Foo",
		Elo:      42,
	}).Error, "cannot create legacy candidate")

	require.NoError(t, migrateCandidates(db), "cannot migrate candidates")
	require.NoError(t, migrateCandidates(db), "candidate migration should be idempotent")
	for _, column := range []string{"user_id", "user_name", "elo"} {
		assert.False(t, db.Migrator().HasColumn("candidates", column),
			"legacy candidate column %s still exists", column)
	}
	for _, column := range model.CandidateRows {
		assert.True(t, db.Migrator().HasColumn("candidates", column),
			"current candidate column %s is missing", column)
	}

	var candidate model.Candidate
	require.NoError(t, db.First(&candidate, 1).Error, "cannot read migrated candidate")
	assert.Equal(t, model.GameID(12), candidate.GameID)
	assert.Equal(t, model.MinimalUser{ID: "foo", Name: "Foo"}, candidate.PlayerInfo.User)
	assert.InDelta(t, 42.0, candidate.PlayerInfo.Elo, 0.000001)

	store := &GORMStore{db: db}
	err := store.AddCandidate(
		13,
		model.MinimalUser{ID: "bar", Name: "Bar"},
		84,
		nil,
	)
	require.NoError(t, err, "cannot add candidate after migration")
}
