package config

import (
	"os"
	"testing"

	"github.com/stretchr/testify/require"

	"gorm.io/driver/postgres"
	"gorm.io/driver/sqlite"
)

func TestReadConfigurationSqliteWithoutDsn(t *testing.T) {
	// Given SQLite configured without a DSN
	os.Clearenv()
	t.Setenv("USE_EMULATOR", "yes")
	t.Setenv("PROJECT_ID", "my-project")
	t.Setenv("DATABASE_TYPE", "sqlite")
	t.Setenv("ALLOW_ORIGIN", "*")

	// When reading the configuration
	config, err := Read()
	// Then SQLite uses the default database file
	require.NoError(t, err, "error when reading the configuration")
	sqliteDialector, ok := config.Database.(*sqlite.Dialector)
	require.True(t, ok, "not a sqlite database")
	require.Equal(t, "everyboard.db", sqliteDialector.DSN, "database name should be everyboard.db")
}

func TestReadConfigurationSqliteWithDsn(t *testing.T) {
	// Given an explicit SQLite database filename
	os.Clearenv()
	t.Setenv("USE_EMULATOR", "yes")
	t.Setenv("PROJECT_ID", "my-project")
	t.Setenv("DATABASE_TYPE", "sqlite")
	databaseName := "foo.db"
	t.Setenv("DATABASE_DSN", databaseName)
	t.Setenv("ALLOW_ORIGIN", "*")

	// When reading the configuration
	config, err := Read()
	// Then SQLite uses that filename as the DSN
	require.NoError(t, err, "error when reading the configuration")
	sqliteDialector, ok := config.Database.(*sqlite.Dialector)
	require.True(t, ok, "not a sqlite database")
	require.Equal(t, databaseName, sqliteDialector.DSN, "database name should be %s", databaseName)
}

func TestReadConfiguarationPostgresWithoutDsn(t *testing.T) {
	// Given Postgres configured without a DSN
	os.Clearenv()
	t.Setenv("USE_EMULATOR", "yes")
	t.Setenv("PROJECT_ID", "my-project")
	t.Setenv("DATABASE_TYPE", "postgres")
	t.Setenv("ALLOW_ORIGIN", "*")

	// When reading the configuration
	_, err := Read()
	// Then the configuration is rejected
	require.Error(t, err, "error when reading the configuration")
}

func TestReadConfigurationPostgresWithDsn(t *testing.T) {
	// Given an explicit Postgres connection string
	os.Clearenv()
	t.Setenv("USE_EMULATOR", "yes")
	t.Setenv("PROJECT_ID", "my-project")
	t.Setenv("DATABASE_TYPE", "postgres")
	dsn := "postgresql://postgres:secret@localhost:5432/testdb?sslmode=disable" //nolint:gosec // Test-only DSN.
	t.Setenv("DATABASE_DSN", dsn)
	t.Setenv("ALLOW_ORIGIN", "*")

	// When reading the configuration
	config, err := Read()
	// Then the dialector uses that connection string
	require.NoError(t, err, "error when reading the configuration")
	postgresDialector, ok := config.Database.(*postgres.Dialector)
	require.True(t, ok, "not a postgres database")
	require.Equal(t, dsn, postgresDialector.DSN, "database name should be %s", dsn)
}

func TestReadConfigurationWithoutOrigin(t *testing.T) {
	// Given a configuration with no allowed origin
	os.Clearenv()
	t.Setenv("USE_EMULATOR", "yes")
	t.Setenv("PROJECT_ID", "my-project")
	t.Setenv("DATABASE_TYPE", "sqlite")

	// When reading the configuration
	_, err := Read()
	// Then the configuration is rejected
	require.Error(t, err, "error when reading the configuration")
}

func TestReadConfigurationWithOrigin(t *testing.T) {
	// Given an explicitly allowed origin
	os.Clearenv()
	t.Setenv("USE_EMULATOR", "yes")
	t.Setenv("PROJECT_ID", "my-project")
	t.Setenv("DATABASE_TYPE", "sqlite")
	t.Setenv("ALLOW_ORIGIN", "everyboard.org")

	// When reading the configuration
	config, err := Read()
	// Then that origin is used
	require.NoError(t, err, "error when reading the configuration")
	require.Equal(t, "everyboard.org", config.Origin, "origin improperly set")
}

func TestReadConfigurationWithoutListenAddr(t *testing.T) {
	// Given no listen address in the environment
	os.Clearenv()
	t.Setenv("USE_EMULATOR", "yes")
	t.Setenv("PROJECT_ID", "my-project")
	t.Setenv("DATABASE_TYPE", "sqlite")
	t.Setenv("ALLOW_ORIGIN", "*")

	// When reading the configuration
	config, err := Read()
	// Then the server uses the default listen address
	require.NoError(t, err, "error when reading the configuration")
	require.Equal(t, ":8081", config.ListenAddr, "listen address improperly set")
}

func TestReadConfigurationWithListenAddr(t *testing.T) {
	// Given a custom listen address
	os.Clearenv()
	t.Setenv("USE_EMULATOR", "yes")
	t.Setenv("PROJECT_ID", "my-project")
	t.Setenv("DATABASE_TYPE", "sqlite")
	t.Setenv("ALLOW_ORIGIN", "*")
	t.Setenv("LISTEN_ADDR", "localhost:1234")

	// When reading the configuration
	config, err := Read()
	// Then the server uses that address
	require.NoError(t, err, "error when reading the configuration")
	require.Equal(t, "localhost:1234", config.ListenAddr, "listen address improperly set")
}

func TestReadConfigurationWebhookDisabledByDefault(t *testing.T) {
	// Given no webhook URL in the environment
	os.Clearenv()
	t.Setenv("DATABASE_TYPE", "sqlite")
	t.Setenv("ALLOW_ORIGIN", "*")

	// When reading the configuration
	config, err := Read()
	// Then webhook notifications are disabled
	require.NoError(t, err)
	require.Empty(t, config.WebhookURL)
}

func TestReadConfigurationWebhook(t *testing.T) {
	// Given a webhook URL and frontend URL in the environment
	os.Clearenv()
	t.Setenv("DATABASE_TYPE", "sqlite")
	t.Setenv("ALLOW_ORIGIN", "*")
	t.Setenv("DISCORD_WEBHOOK_URL", "https://discord.com/api/webhooks/id/token")
	t.Setenv("FRONTEND_URL", "https://everyboard.org")

	// When reading the configuration
	config, err := Read()
	// Then both URLs are loaded
	require.NoError(t, err)
	require.Equal(t, "https://discord.com/api/webhooks/id/token", config.WebhookURL)
	require.Equal(t, "https://everyboard.org", config.FrontendURL)
}
