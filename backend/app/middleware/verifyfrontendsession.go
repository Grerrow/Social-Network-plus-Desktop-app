package middleware

import (
	"encoding/json"
	"log"
	"net/http"

	"social-network/db"
)

// for front end to verify session and get user info (useful for having user data on page load)
func MeHandler(w http.ResponseWriter, r *http.Request) {
	log.Printf("🔍 [/me] Request from origin: %s, User-Agent: %s", r.Header.Get("Origin"), r.Header.Get("User-Agent"))

	cookie, err := r.Cookie("session_token")
	if err != nil {
		log.Printf("🔍 [/me] No session cookie found: %v", err)
		w.WriteHeader(http.StatusUnauthorized)
		json.NewEncoder(w).Encode(map[string]interface{}{"error": "Not authenticated"})
		return
	}

	log.Printf("🔍 [/me] Session cookie found: %s...", cookie.Value[:8])
	userID := GetUserId(cookie.Value)
	if userID <= 0 {
		log.Printf("🔍 [/me] Invalid session for cookie: %s...", cookie.Value[:8])
		w.WriteHeader(http.StatusUnauthorized)
		json.NewEncoder(w).Encode(map[string]interface{}{"error": "Invalid session"})
		return
	}

	log.Printf("🔍 [/me] Valid session found for userID: %d", userID)

	// Optionally fetch user details
	var username, email, firstName, lastName, avatar string
	err = db.Database.QueryRow("SELECT username, email, avatar, first_name, last_name FROM users WHERE id = ?", userID).Scan(&username, &email, &avatar, &firstName, &lastName)
	if err != nil {
		log.Printf("🔍 [/me] Error fetching user data for userID %d: %v", userID, err)
		w.WriteHeader(http.StatusInternalServerError)
		return
	}

	log.Printf("🔍 [/me] Successfully returning user data for: %s (ID: %d)", username, userID)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]interface{}{
		"user": map[string]interface{}{
			"id":         userID,
			"username":   username,
			"first_name": firstName,
			"last_name":  lastName,
			"email":      email,
			"avatar":     avatar,
		},
	})
}
