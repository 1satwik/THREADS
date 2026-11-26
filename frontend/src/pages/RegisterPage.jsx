// pages/RegisterPage.jsx
//
// The registration form for THREADS.
//
// What this page does:
//   1. Collects name, email, password, and confirm-password
//   2. Validates all fields client-side before hitting the network
//   3. Calls register() from AuthContext — which calls POST /api/auth/register
//   4. On success → redirects to Home (the user is now logged in automatically)
//   5. On failure → shows the exact error message from the backend
//   6. Prevents double-submissions with a loading state

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './AuthPage.css'

function RegisterPage() {
  // ── Auth context ────────────────────────────────────────────────────────────
  // register() calls the backend and immediately logs the user in on success.
  const { register } = useAuth()

  // ── Routing ─────────────────────────────────────────────────────────────────
  const navigate = useNavigate()

  // ── Local form state ────────────────────────────────────────────────────────
  const [name,         setName]         = useState('')
  const [email,        setEmail]        = useState('')
  const [password,     setPassword]     = useState('')
  const [confirmPass,  setConfirmPass]  = useState('')
  const [error,        setError]        = useState('')
  const [submitting,   setSubmitting]   = useState(false)


  // ── Form submission ──────────────────────────────────────────────────────────
  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    // ── Client-side validation ─────────────────────────────────────────────
    // We validate in this exact order so the user gets one clear message at a time.

    if (!name.trim()) {
      setError('Please enter your full name.')
      return
    }

    if (name.trim().length > 60) {
      setError('Name cannot exceed 60 characters.')
      return
    }

    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }

    // Basic email format check — same regex the backend User model uses
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    if (!password) {
      setError('Please create a password.')
      return
    }

    // Mirror the backend's minimum length requirement (User.js: minlength: 6)
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    if (!confirmPass) {
      setError('Please confirm your password.')
      return
    }

    // This check can only be done on the frontend — the backend never receives confirmPass
    if (password !== confirmPass) {
      setError('Passwords do not match.')
      return
    }

    // ── Call the backend via AuthContext ───────────────────────────────────
    setSubmitting(true)

    try {
      // register() calls POST /api/auth/register.
      // On success it also logs the user in (saves token + user to AuthContext).
      await register(name.trim(), email.trim(), password)

      // Registration succeeded and the user is now logged in — go to Home.
      navigate('/', { replace: true })
    } catch (err) {
      // Backend errors arrive here: "An account with this email already exists." etc.
      setError(err.message || 'Registration failed. Please try again.')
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
        <h1 className="auth-page__title">Create an account</h1>
        <p className="auth-page__subtitle">Join THREADS and start shopping.</p>

        {/* ── Error banner ── */}
        {error && (
          <p className="auth-page__error" role="alert" aria-live="polite">
            {error}
          </p>
        )}

        {/* ── Form ── */}
        <form className="auth-page__form" onSubmit={handleSubmit} noValidate>

          {/* Full name */}
          <div className="auth-page__field">
            <label className="auth-page__label" htmlFor="reg-name">
              Full name
            </label>
            <input
              id="reg-name"
              className="auth-page__input"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          {/* Email */}
          <div className="auth-page__field">
            <label className="auth-page__label" htmlFor="reg-email">
              Email address
            </label>
            <input
              id="reg-email"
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

          {/* Password */}
          <div className="auth-page__field">
            <label className="auth-page__label" htmlFor="reg-password">
              Password
              <span className="auth-page__hint"> (min. 6 characters)</span>
            </label>
            <input
              id="reg-password"
              className="auth-page__input"
              type="password"
              autoComplete="new-password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          {/* Confirm password */}
          <div className="auth-page__field">
            <label className="auth-page__label" htmlFor="reg-confirm">
              Confirm password
            </label>
            <input
              id="reg-confirm"
              className="auth-page__input"
              type="password"
              autoComplete="new-password"
              placeholder="Repeat your password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="auth-page__btn"
            disabled={submitting}
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        {/* ── Footer link ── */}
        <p className="auth-page__switch">
          Already have an account?{' '}
          <Link to="/login" className="auth-page__switch-link">
            Sign in
          </Link>
        </p>

      </div>
    </section>
  )
}

export default RegisterPage

