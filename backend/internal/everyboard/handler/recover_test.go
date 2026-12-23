package handler

import (
	"testing"

	"github.com/stretchr/testify/assert"

	"github.com/EveryBoard/EveryBoard/internal/everyboard/apperror"
)

func TestRecoverMiddleware(t *testing.T) {
	// When a handler panics inside the recovery middleware
	err := RecoverMiddleware("testuser", func() error {
		panic("something went wrong")
	})
	// Then the middleware returns an internal error
	assert.Equal(t, apperror.ErrorInternal, err, "expected ErrorInternal")
}
