// pages/LoginPage.jsx
//
// The login form for THREADS.
//
// What this page does:
//   1. Renders email + password fields
//   2. Runs client-side validation before hitting the network
//   3. Calls login() from AuthContext — which calls POST /api/auth/login
//   4. On success → redirects to wherever the user was going (or Home)
//   5. On failure → shows the exact error message from the backend
//   6. Prevents double-submissions with a loading state

import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './AuthPage.css'

function LoginPage() {
  // ── Auth context ────────────────────────────────────────────────────────────
  // We only need login() from the context.
  // All token storage and user state management happens inside AuthContext.
  const { login } = useAuth()

  // ── Routing ─────────────────────────────────────────────────────────────────
  // useNavigate lets us redirect programmatically after a successful login.
  // useLocation lets us read `state.from` — the page the user was trying to
  // reach before being redirected to login (set by ProtectedRoute in Step 3).
  const navigate  = useNavigate()
  const location  = useLocation()

  // After login, go back to where the user came from, or fall back to Home.
  const redirectTo = location.state?.from || '/'

  // ── Local form state ────────────────────────────────────────────────────────
  const [email,     setEmail]     = useState('')
  const [password,  setPassword]  = useState('')
  const [error,     setError]     = useState('')     // message shown under the form
  const [submitting, setSubmitting] = useState(false) // true while awaiting the API


  // ── Form submission ──────────────────────────────────────────────────────────
  async function handleSubmit(event) {
    // Prevent the browser from reloading the page (default form behaviour)
    event.preventDefault()

    // Clear any previous error so the user sees a fresh attempt
    setError('')

    // ── Client-side validation ─────────────────────────────────────────────
    // These checks run instantly in the browser — no network round-trip needed.
    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    if (!password) {
      setError('Please enter your password.')
      return
    }

    // ── Call the backend via AuthContext ───────────────────────────────────
    setSubmitting(true)   // show spinner and disable the button

    try {
      // login() calls POST /api/auth/login and throws an Error if it fails.
      // On success it saves the token and user into AuthContext state.
      await login(email.trim(), password)

      // If we got here, login succeeded — navigate to the intended page.
      navigate(redirectTo, { replace: true })
    } catch (err) {
      // The error message comes directly from the backend (e.g. "Invalid email or password.")
      setError(err.message || 'Login failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <section className="auth-page">
      <div className="auth-page__card">

        {/* ── Brand heading ── */}
        <div className="auth-page__brand">THREADS</div>
        <h1 className="auth-page__title">Welcome back</h1>
        <p className="auth-page__subtitle">Sign in to your account to continue.</p>

        {/* ── Error banner ───────────────────────────────────────────────────
            Only rendered when there is an error message.
            aria-live="polite" tells screen readers to announce it automatically. */}
        {error && (
          <p className="auth-page__error" role="alert" aria-live="polite">
            {error}
          </p>
        )}

        {/* ── Form ── */}
        <form className="auth-page__form" onSubmit={handleSubmit} noValidate>

          {/* Email field
              noValidate on the form disables browser's built-in popups
              so we can show our own styled errors instead. */}
          <div className="auth-page__field">
            <label className="auth-page__label" htmlFor="login-email">
              Email address
            </label>
            <input
              id="login-email"
              className="auth-page__input"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          {/* Password field */}
          <div className="auth-page__field">
            <label className="auth-page__label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              className="auth-page__input"
              type="password"
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          {/* Submit button
              disabled while submitting so the user can't click twice.
              The button text changes to give clear feedback. */}
          <button
            type="submit"
            className="auth-page__btn"
            disabled={submitting}
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        {/* ── Footer link ── */}
        <p className="auth-page__switch">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="auth-page__switch-link">
            Create one
          </Link>
        </p>

      </div>
    </section>
  )
}

export default LoginPage

