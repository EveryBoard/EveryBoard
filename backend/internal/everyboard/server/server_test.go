package server

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestCors(t *testing.T) {
	// Given a server configured to allow any origin
	server := New("127.0.0.1:0", "*", http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
	}), gameStoreStub{})

	request := httptest.NewRequestWithContext(t.Context(), http.MethodOptions, "/ws", nil)
	recorder := httptest.NewRecorder()

	// When handling a preflight request
	server.Handler.ServeHTTP(recorder, request)

	// Then the response allows any origin without credentials
	assert.Contains(t, []int{http.StatusOK, http.StatusNoContent}, recorder.Code, "unexpected CORS status")
	assert.Equal(t, "*", recorder.Header().Get("Access-Control-Allow-Origin"), "invalid Access-Control-Allow-Origin")
	assert.Empty(t, recorder.Header().Get("Access-Control-Allow-Credentials"), "wildcard CORS must not allow credentials")
}

func TestVersion(t *testing.T) {
	// Given an initialized server
	server := New("127.0.0.1:0", "*", http.NotFoundHandler(), gameStoreStub{})
	request := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/version", nil)
	recorder := httptest.NewRecorder()

	// When requesting the version endpoint
	server.Handler.ServeHTTP(recorder, request)

	// Then the response contains the backend version
	require.Equal(t, http.StatusOK, recorder.Code)
	require.Equal(t, Version, recorder.Body.String())
}
