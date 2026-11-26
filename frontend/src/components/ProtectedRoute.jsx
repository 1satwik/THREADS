// components/ProtectedRoute.jsx
//
// A "guard" component that wraps any route requiring authentication.
//
// How it works:
//   • loading  → while AuthContext is still checking localStorage on startup,
//                render nothing (a blank screen for a split-second is better
//                than a flicker from "logged-out" → "logged-in").
//   • logged out → redirect the user to /login.
//                  We pass the current URL as `state.from` so LoginPage can
//                  send the user back after a successful login.
//   • logged in  → render the actual page normally.
//
// Usage in App.jsx:
//   <Route
//     path="/checkout"
//     element={
//       <ProtectedRoute>
//         <CheckoutPage />
//       </ProtectedRoute>
//     }
//   />
//
// The user never sees a 403 page — they are silently redirected to login,
// and once they sign in they land exactly where they tried to go.

import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children }) {
  // Pull the three things we need from AuthContext:
  //   loading        — true while the startup token-check is still running
  //   isAuthenticated — true when a valid user session exists
  const { loading, isAuthenticated } = useAuth()

  // useLocation gives us the current URL so we can pass it to LoginPage
  // as the "come back here after login" destination.
  const location = useLocation()

  // ── Case 1: still checking the saved token ─────────────────────────────────
  // AuthContext's restoreSession() is async — it fires on mount and sets
  // `loading` to false when done.  While it's running we don't yet know if
  // the user is logged in, so we render nothing rather than incorrectly
  // redirecting a logged-in user to /login.
  //
  // null renders nothing — no flash, no layout shift, no spinner needed
  // because this phase only lasts ~200–400ms (one network round-trip).
  if (loading) {
    return null
  }

  // ── Case 2: not authenticated ──────────────────────────────────────────────
  // Replace the current history entry so the Back button doesn't send the
  // user back to a protected page they can't see.
  //
  // `state: { from: location.pathname }` is read by LoginPage:
  //   const redirectTo = location.state?.from || '/'
  // This means after a successful login, the user lands on the page they
  // originally wanted — not just the homepage.
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    )
  }

  // ── Case 3: authenticated ──────────────────────────────────────────────────
  // The user is logged in — render the protected page as normal.
  return children
}

export default ProtectedRoute

