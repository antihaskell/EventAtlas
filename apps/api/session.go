package main

import (
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net"
	"net/http"
	"net/mail"
	"net/url"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"golang.org/x/crypto/argon2"
)

const sessionCookie = "eventatlas_session"
const passwordPrefix = "$argon2id$v=19$m=65536,t=3,p=2$"

func passwordHash(password string) string {
	salt := make([]byte, 16)
	rand.Read(salt)
	sum := argon2.IDKey([]byte(password), salt, 3, 65536, 2, 32)
	return passwordPrefix + base64.RawStdEncoding.EncodeToString(salt) + "$" + base64.RawStdEncoding.EncodeToString(sum)
}
func passwordMatches(password, encoded string) bool {
	if !strings.HasPrefix(encoded, passwordPrefix) {
		return false
	}
	left, right, ok := strings.Cut(strings.TrimPrefix(encoded, passwordPrefix), "$")
	salt, e1 := base64.RawStdEncoding.DecodeString(left)
	sum, e2 := base64.RawStdEncoding.DecodeString(right)
	if !ok || e1 != nil || e2 != nil || len(salt) != 16 || len(sum) != 32 {
		return false
	}
	return subtle.ConstantTimeCompare(sum, argon2.IDKey([]byte(password), salt, 3, 65536, 2, 32)) == 1
}

func (a api) checkOrigin(r *http.Request) error {
	origin := r.Header.Get("Origin")
	if origin == "" {
		return nil
	}
	u, err := url.Parse(origin)
	scheme := "https"
	if a.demo {
		scheme = "http"
	}
	if err != nil || u.Scheme != scheme || u.Host != r.Host || u.Path != "" || u.User != nil || u.RawQuery != "" || u.Fragment != "" {
		return problem{403, "forbidden", "Недопустимый источник запроса."}
	}
	return nil
}

func (a api) login(w http.ResponseWriter, r *http.Request) error {
	if err := a.checkOrigin(r); err != nil {
		return err
	}
	var input struct {
		Email    string `json:"email"`
		Password string `json:"password"`
		Client   string `json:"client"`
	}
	if err := readBody(w, r, &input, false); err != nil {
		return err
	}
	input.Email = strings.ToLower(strings.TrimSpace(input.Email))
	addr, parseErr := mail.ParseAddress(input.Email)
	if parseErr != nil || addr.Address != input.Email || len(input.Email) > 254 || len(input.Password) == 0 || len(input.Password) > 128 || (input.Client != "web" && input.Client != "capacitor") {
		return invalid("Проверьте адрес, пароль и тип клиента.")
	}
	var id, encoded string
	err := a.db.QueryRow(r.Context(), `SELECT a.id::text,c.password_hash FROM accounts a JOIN account_credentials c ON c.account_id=a.id WHERE a.email=$1 AND a.status='active'`, input.Email).Scan(&id, &encoded)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return err
	}
	if err != nil || !passwordMatches(input.Password, encoded) {
		return problem{401, "invalid_credentials", "Неверная почта или пароль."}
	}
	bytes := make([]byte, 32)
	rand.Read(bytes)
	token := base64.RawURLEncoding.EncodeToString(bytes)
	hash := sha256.Sum256([]byte(token))
	var expires time.Time
	if err = a.db.QueryRow(r.Context(), `INSERT INTO sessions(account_id,token_hash,expires_at) VALUES ($1::uuid,$2,now()+interval '30 days') RETURNING expires_at`, id, hash[:]).Scan(&expires); err != nil {
		return err
	}
	response := object{"account_id": id, "expires_at": expires.UTC()}
	if input.Client == "web" {
		http.SetCookie(w, &http.Cookie{Name: sessionCookie, Value: token, Path: "/api/v1", HttpOnly: true, Secure: !a.demo, SameSite: http.SameSiteLaxMode, Expires: expires})
	} else {
		response["session_token"] = token
	}
	send(w, 200, response)
	return nil
}

type actor struct{ id, session string }

func (a api) actor(r *http.Request) (actor, error) {
	var who actor
	var token string
	cookie, cookieErr := r.Cookie(sessionCookie)
	header := r.Header.Get("Authorization")
	if cookieErr == nil {
		if header != "" {
			return who, invalid("Передайте один способ авторизации.")
		}
		if r.Method != "GET" && r.Method != "HEAD" {
			if err := a.checkOrigin(r); err != nil {
				return who, err
			}
		}
		token = cookie.Value
	} else {
		var ok bool
		token, ok = strings.CutPrefix(header, "Bearer ")
		if !ok {
			return who, unauthorized
		}
	}
	raw, err := base64.RawURLEncoding.DecodeString(token)
	if err != nil || len(raw) != 32 {
		return who, unauthorized
	}
	hash := sha256.Sum256([]byte(token))
	err = a.db.QueryRow(r.Context(), `UPDATE sessions s SET last_seen_at=now() FROM accounts a
 WHERE s.account_id=a.id AND s.token_hash=$1 AND a.status='active' AND s.revoked_at IS NULL
 AND s.expires_at>now() AND s.last_seen_at>now()-interval '7 days' RETURNING a.id::text,s.id::text`, hash[:]).Scan(&who.id, &who.session)
	if errors.Is(err, pgx.ErrNoRows) {
		return who, unauthorized
	}
	return who, err
}

func (a api) logout(w http.ResponseWriter, r *http.Request) error {
	who, err := a.actor(r)
	if err != nil {
		return err
	}
	if _, err = a.db.Exec(r.Context(), `UPDATE sessions SET revoked_at=now() WHERE id=$1::uuid`, who.session); err != nil {
		return err
	}
	if _, err = r.Cookie(sessionCookie); err == nil {
		http.SetCookie(w, &http.Cookie{Name: sessionCookie, Value: "", Path: "/api/v1", HttpOnly: true, Secure: !a.demo, SameSite: http.SameSiteLaxMode, MaxAge: -1})
	}
	w.WriteHeader(204)
	return nil
}

func (a api) me(w http.ResponseWriter, r *http.Request) error {
	who, err := a.actor(r)
	if err != nil {
		return err
	}
	var body json.RawMessage
	err = a.db.QueryRow(r.Context(), `SELECT jsonb_build_object('id',a.id,'email',a.email,
 'participant',CASE WHEN p.id IS NOT NULL THEN jsonb_build_object('id',p.id,'display_name',p.display_name) END,
 'organizer',CASE WHEN o.id IS NOT NULL THEN jsonb_build_object('id',o.id,'public_name',o.public_name,
 'verification_state',o.verification_state,'can_edit_drafts',o.verification_state IN ('pending','verified'),
 'can_publish',o.verification_state='verified') END)
 FROM accounts a LEFT JOIN participant_profiles p ON p.account_id=a.id
 LEFT JOIN organizer_members m ON m.account_id=a.id LEFT JOIN organizers o ON o.id=m.organizer_id WHERE a.id=$1::uuid`, who.id).Scan(&body)
	if err == nil {
		send(w, 200, body)
	}
	return err
}

func demoListen(addr string) bool {
	host, _, err := net.SplitHostPort(addr)
	ip := net.ParseIP(host)
	return err == nil && ip != nil && ip.IsLoopback()
}
