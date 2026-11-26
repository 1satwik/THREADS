// context/AuthContext.jsx
//
// AuthContext is the "single source of truth" for everything authentication-related.
// It answers the question: "Is a user currently logged in, and who are they?"
//
// Any component in the app can call useAuth() to get:
//   • user        — the logged-in user object { id, name, email }, or null
//   • token       — the JWT string, or null
//   • loading     — true while we are checking a saved token on startup
//   • register()  — create a new account
//   • login()     — log in with email + password
//   • logout()    — clear everything and go back to "logged out"
//
// ─── Persistence strategy ────────────────────────────────────────────────────
// We store the JWT in localStorage under the key "threads_token".
// When the app first loads we read that key, hit GET /api/auth/me to validate
// the token is still good, and restore the session.  If the token has expired
// or been tampered with the backend returns 401 and we silently wipe it.
// ─────────────────────────────────────────────────────────────────────────────

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

// ─── 1. Constants ─────────────────────────────────────────────────────────────

// The key we use in localStorage to save / retrieve the JWT.
// Using a named constant avoids typos (e.g. "threads_tken" vs "threads_token").
const TOKEN_KEY = 'threads_token'

// The base URL of our backend API.
// Vite exposes variables from the .env file that start with VITE_ via import.meta.env.
// If the variable is not set we fall back to localhost for local development.
const rawApiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const API_BASE = rawApiBase.replace(/\/+$/, '')

// ─── 2. Create the Context ───────────────────────────────────────────────────
// createContext(null) creates an empty context.
// The null default is intentional — our useAuth() hook will throw a helpful
// error if someone tries to use it outside of AuthProvider.
const AuthContext = createContext(null)

// ─── 3. AuthProvider component ───────────────────────────────────────────────
// This component wraps the entire app (we will add it to App.jsx later).
// It owns all the state and exposes the functions via Context.
export function AuthProvider({ children }) {

  // ── State ──────────────────────────────────────────────────────────────────
  // user    : the logged-in user's data, or null when logged out
  // token   : the raw JWT string, or null
  // loading : true only during the initial startup token-check
  const [user, setUser]       = useState(null)
  const [token, setToken]     = useState(null)
  const [loading, setLoading] = useState(true)   // starts true — we haven't checked yet


  // ── Internal helper: persist token ────────────────────────────────────────
  // Saves the token to both React state AND localStorage so it survives page reloads.
  // If newToken is null we clear everything (used by logout).
  //
  // useCallback memoizes the function — it won't be recreated on every render,
  // which keeps the useEffect dependency array stable.
  const persistToken = useCallback((newToken) => {
    if (newToken) {
      localStorage.setItem(TOKEN_KEY, newToken)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
    setToken(newToken)
  }, [])


  // ── Internal helper: call the backend API ─────────────────────────────────
  // A thin wrapper around fetch() that:
  //   • always sends JSON
  //   • automatically attaches the Authorization header when a token exists
  //   • throws a proper Error with the backend's message if the status is not 2xx
  //
  // This helper lives here (not in a separate file) so it can close over `token`
  // from state without prop-drilling.
  const apiFetch = useCallback(
    async (endpoint, options = {}) => {
      const headers = { 'Content-Type': 'application/json' }

      // If we have a token, include it so protected endpoints accept the request.
      // The backend's authMiddleware.js looks for exactly this header format.
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: { ...headers, ...options.headers },
      })

      // Parse the JSON body regardless of whether the request succeeded.
      // Our backend always responds with JSON (see errorHandler.js).
      const data = await response.json()

      // If the HTTP status is not in the 200–299 range the request failed.
      // We throw an Error using the message our backend sent so the caller
      // can display it directly to the user.
      if (!response.ok) {
        const error = new Error(data.message || 'Something went wrong.')
        error.status = response.status   // attach the status code for the caller
        throw error
      }

      return data
    },
    [token]   // re-create apiFetch whenever the token changes
  )


  // ── Startup effect: restore session from localStorage ─────────────────────
  // This runs ONCE when the component first mounts (the empty [] dependency array).
  // It checks if the user was logged in before they closed/refreshed the tab.
  //
  // Why do we validate the token instead of just trusting it?
  // Because the token might have expired during the time the tab was closed.
  // We ask the backend to confirm it is still valid.
  useEffect(() => {
    async function restoreSession() {
      const savedToken = localStorage.getItem(TOKEN_KEY)

      if (!savedToken) {
        // No saved token — user was never logged in. Nothing to restore.
        setLoading(false)
        return
      }

      try {
        // Temporarily put the saved token in the Authorization header.
        // We cannot use apiFetch here because `token` state is still null.
        // So we build the request manually.
        const response = await fetch(`${API_BASE}/auth/me`, {
          headers: {
            'Content-Type':  'application/json',
            'Authorization': `Bearer ${savedToken}`,
          },
        })

        const data = await response.json()

        if (response.ok) {
          // Token is valid — restore the session silently.
          setToken(savedToken)
          setUser(data.user)
        } else {
          // The backend explicitly rejected the token with a non-2xx status
          // (most likely 401 Unauthorized — expired or tampered token).
          // Only in this case do we delete the token from localStorage.
          localStorage.removeItem(TOKEN_KEY)
        }
      } catch {
        // fetch() itself threw — this means a NETWORK error:
        // the backend is offline, the user has no internet, DNS failed, etc.
        //
        // Crucially: the backend never responded, so we have NO information
        // about whether the token is valid or not.  Deleting it here would
        // log the user out every time they open the app without Wi-Fi.
        //
        // Safe strategy: keep the token in localStorage untouched.
        // The user will appear as "logged out" for this session only.
        // The next time the app loads and the network is available, the
        // token will be validated normally and the session will be restored.
      } finally {
        // Whether we succeeded or failed, the check is done.
        // Setting loading to false lets the rest of the app render.
        setLoading(false)
      }
    }

    restoreSession()
  }, [])   // ← empty array: run only on first mount, never again


  // ── register() ────────────────────────────────────────────────────────────
  // Creates a new account, then immediately logs the user in.
  //
  // Parameters:
  //   name     — the user's display name
  //   email    — their email address
  //   password — plain-text password (the backend hashes it; we never store it)
  //
  // Returns: nothing (throws on failure so the form can catch and display the error)
  const register = useCallback(
    async (name, email, password) => {
      // apiFetch throws if the status is not 2xx, so this will propagate
      // any "email already exists" or "password too short" errors to the caller.
      const data = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      })

      // Backend responds with { success, token, user } — same as login.
      persistToken(data.token)
      setUser(data.user)
    },
    [apiFetch, persistToken]
  )


  // ── login() ───────────────────────────────────────────────────────────────
  // Verifies credentials and starts a session.
  //
  // Parameters:
  //   email    — the user's email address
  //   password — their plain-text password
  //
  // Returns: nothing (throws on failure so the form can display "Invalid email or password")
  const login = useCallback(
    async (email, password) => {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })

      // Backend responds with { success, token, user }.
      // We save the token and store the user object in state.
      persistToken(data.token)
      setUser(data.user)
    },
    [apiFetch, persistToken]
  )


  // ── logout() ──────────────────────────────────────────────────────────────
  // Ends the session locally.
  //
  // Note: JWT tokens are stateless — the backend has no session to destroy.
  // Logging out simply means we forget the token on the client side.
  // Once removed, every future request will be treated as unauthenticated.
  const logout = useCallback(() => {
    persistToken(null)   // clears localStorage and sets token state to null
    setUser(null)
  }, [persistToken])


  // ── Derived state ─────────────────────────────────────────────────────────
  // isAuthenticated is a convenience boolean — cleaner to read than `user !== null`
  // in components (e.g. `if (isAuthenticated) { ... }`).
  const isAuthenticated = user !== null


  // ── Build the value object ────────────────────────────────────────────────
  // useMemo ensures this object is only recreated when one of its dependencies
  // actually changes — not on every render.  This prevents unnecessary re-renders
  // in components that consume the context.
  const value = useMemo(
    () => ({
      user,            // { id, name, email } or null
      token,           // JWT string or null
      loading,         // true while checking saved token on startup
      isAuthenticated, // boolean shortcut
      register,        // async (name, email, password) => void
      login,           // async (email, password) => void
      logout,          // () => void
    }),
    [user, token, loading, isAuthenticated, register, login, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}


// ─── 4. useAuth() hook ────────────────────────────────────────────────────────
// This is what every component imports to access auth state and functions.
//
// Usage example:
//   const { user, login, logout, isAuthenticated } = useAuth()
//
// The throw ensures developers get a clear error message if they forget to
// wrap their component tree with <AuthProvider>.
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}

