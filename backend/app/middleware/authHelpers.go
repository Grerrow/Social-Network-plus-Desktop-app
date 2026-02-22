package middleware

import (
	"log"
	"net/http"
	"time"

	"social-network/db"

	"github.com/google/uuid"
)

// create a session
func CreateSession(userID int, w http.ResponseWriter) {
	log.Printf("🍪 [BACKEND] CreateSession called for userID: %d", userID)

	// deleting any existing session:
	_, err := db.Database.Exec("DELETE FROM sessions WHERE user_id = ?", userID)
	if err != nil {
		log.Printf("❌ [BACKEND] Failed to delete old session: %v", err)
		http.Error(w, "Failed to remove old session", http.StatusInternalServerError)
		return
	}
	log.Printf("✅ [BACKEND] Old sessions deleted for userID: %d", userID)

	// generating a new Session ID and storing it in DB:
	sessionID := uuid.New().String()
	expirationTime := time.Now().Add(24 * time.Hour) // 1-day session
	log.Printf("🔑 [BACKEND] Generated sessionID: %s, expires: %v", sessionID, expirationTime)

	_, err = db.Database.Exec("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)",
		sessionID, userID, expirationTime)
	if err != nil {
		log.Printf("❌ [BACKEND] Failed to insert new session: %v", err)
		http.Error(w, "Failed to create session", http.StatusInternalServerError)
		return
	}
	log.Printf("✅ [BACKEND] New session inserted to database")

	// creating a cookie
	//for browser to attach to future requests, so we can identify the user
	cookie := http.Cookie{
		Name:     "session_token",
		Value:    sessionID,
		Expires:  expirationTime,
		HttpOnly: true, // we use this to prevent JavaScript access
		// SameSite settings: because we operate in localhost and in http (not https) during development, we need to allow cross-site cookies in this context.
		//  In production with HTTPS, the default SameSite setting will provide good security while still allowing necessary cross-site usage.
		SameSite: http.SameSiteDefaultMode, // this is a good default that allows cross-site cookies in secure contexts (like localhost) but prevents them in less secure contexts
		Path:     "/",                      // this way the cookie is available across the entire site
		Secure:   false,                    // Set to false for localhost HTTP development
		Domain:   "",                       // Empty domain for localhost compatibility
	}
	log.Printf("🍪 [BACKEND] Cookie created: %+v", cookie)

	// setting the cookie in the user's browser
	http.SetCookie(w, &cookie)
	log.Printf("✅ [BACKEND] Cookie set in response header")
}

// get cookie value (session id) from request
func GetCookieValue(r *http.Request) string {
	cookie, err := r.Cookie("session_token")
	if err != nil {
		log.Printf("Error retrieving session_token cookie: %v", err)
		return ""
	}
	return cookie.Value
}

// check if user exists in DB using his cookie.value (session ID)
// THIS FUNCTION IS NOT NECESSARY WHEN YOU HAVE AUTH.MIDDLEWARE
// too late to change it now tho
func GetUserId(cookieValue string) int {
	if cookieValue == "" {
		log.Printf("🔍 [SESSION] GetUserId called with empty cookieValue")
		return -1
	}

	var userId int
	var expiresAt string
	err := db.Database.QueryRow("SELECT user_id, expires_at FROM sessions WHERE id = ?", cookieValue).Scan(&userId, &expiresAt)
	if err != nil {
		log.Printf("🔍 [SESSION] GetUserId error for session %s: %v", cookieValue[:8]+"...", err)
		return -1 // returning -1 is clearer for "not found" result
	}

	log.Printf("🔍 [SESSION] Found session for userID %d, expires at: %s", userId, expiresAt)
	return userId
}

func GetUsername(userID int) string {
	var username string
	err := db.Database.QueryRow("SELECT username FROM users WHERE id = ?", userID).Scan(&username)
	if err != nil {
		log.Printf("GetUsername error: %v", err)
		return "" // returning empty string if not found
	}
	return username
}
