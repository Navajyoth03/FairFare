import { useState } from 'react'

function Auth({ onLoginSuccess, onOpenPrivacy, onOpenTerms }) {
  const [view, setView] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [signupOtpCode, setSignupOtpCode] = useState('')

  const handleSubmit = async () => {
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Something went wrong')
        setLoading(false)
        return
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('email', data.email)
      localStorage.setItem('username', data.username)
      onLoginSuccess(data.token, data.email, data.username)
    } catch (err) {
      setError('Could not connect to server')
    }

    setLoading(false)
  }

  const handleSignupRequestOtp = async () => {
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/signup/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Something went wrong')
        setLoading(false)
        return
      }

      setMessage('Verification code sent. Check your inbox (and spam folder).')
      setView('signup-verify')
    } catch (err) {
      setError('Could not connect to server')
    }

    setLoading(false)
  }

  const handleSignupVerify = async () => {
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/signup/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp_code: signupOtpCode, password })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Something went wrong')
        setLoading(false)
        return
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('email', data.email)
      localStorage.setItem('username', data.username)
      onLoginSuccess(data.token, data.email, data.username)
    } catch (err) {
      setError('Could not connect to server')
    }

    setLoading(false)
  }

  const handleForgotPassword = async () => {
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Something went wrong')
        setLoading(false)
        return
      }

      setMessage('If this email exists, a reset code has been sent. Check your inbox (and spam folder).')
      setView('reset')
    } catch (err) {
      setError('Could not connect to server')
    }

    setLoading(false)
  }

  const handleResetPassword = async () => {
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp_code: otpCode, new_password: newPassword })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Something went wrong')
        setLoading(false)
        return
      }

      setMessage('Password reset successful. You can now log in.')
      setView('login')
      setPassword('')
      setOtpCode('')
      setNewPassword('')
    } catch (err) {
      setError('Could not connect to server')
    }

    setLoading(false)
  }

  return (
    <div className="auth-shell">
      <div className="auth-center">
        <div className="auth-card">
          <h1 className="auth-brand">
            Fair<span className="brand-accent">Fare</span>
          </h1>
          <p className="auth-subtitle">
            Compare route fares and travel times across bikes, autos, and cabs.
          </p>

          {view === 'login' && (
            <>
              <h2 style={{ marginBottom: '16px' }}>Log In</h2>

              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              {message && <p style={{ color: '#4ADE80', fontSize: '13px' }}>{message}</p>}
              {error && <p style={{ color: '#F87171', fontSize: '14px' }}>{error}</p>}

              <button onClick={handleSubmit} disabled={loading} style={{ width: '100%', marginTop: '6px' }}>
                {loading ? 'Please wait...' : 'Log In'}
              </button>

              <p
                className="auth-link"
                onClick={() => { setView('forgot'); setError(''); setMessage('') }}
              >
                Forgot password?
              </p>

              <p
                className="auth-link"
                onClick={() => { setView('signup'); setError(''); setMessage('') }}
                style={{ marginTop: '10px', fontSize: '14px' }}
              >
                Don&apos;t have an account? <span className="auth-link-accent">Sign up</span>
              </p>
            </>
          )}

          {view === 'forgot' && (
            <>
              <h2 style={{ marginBottom: '8px' }}>Reset Password</h2>
              <p style={{ color: '#94A3B8', fontSize: '14px', marginBottom: '16px' }}>
                Enter your email and we&apos;ll send you a reset code.
              </p>

              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              {error && <p style={{ color: '#F87171', fontSize: '14px' }}>{error}</p>}

              <button onClick={handleForgotPassword} disabled={loading} style={{ width: '100%', marginTop: '6px' }}>
                {loading ? 'Sending...' : 'Send Reset Code'}
              </button>

              <p
                className="auth-link auth-link-accent"
                onClick={() => { setView('login'); setError(''); setMessage('') }}
                style={{ fontSize: '14px' }}
              >
                Back to login
              </p>
            </>
          )}

          {view === 'signup' && (
            <>
              <h2 style={{ marginBottom: '8px' }}>Create Account</h2>
              <p style={{ color: '#94A3B8', fontSize: '14px', marginBottom: '16px' }}>
                Enter your email to get started. We&apos;ll send a verification code.
              </p>

              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              {error && <p style={{ color: '#F87171', fontSize: '14px' }}>{error}</p>}

              <button onClick={handleSignupRequestOtp} disabled={loading} style={{ width: '100%', marginTop: '6px' }}>
                {loading ? 'Sending...' : 'Send Verification Code'}
              </button>

              <p
                className="auth-link"
                onClick={() => { setView('login'); setError(''); setMessage('') }}
              >
                Already have an account? <span className="auth-link-accent">Log in</span>
              </p>
            </>
          )}

          {view === 'signup-verify' && (
            <>
              <h2 style={{ marginBottom: '8px' }}>Verify Your Email</h2>
              {message && <p style={{ color: '#4ADE80', fontSize: '13px', marginBottom: '12px' }}>{message}</p>}

              <input
                type="text"
                placeholder="6-digit code"
                value={signupOtpCode}
                onChange={(e) => setSignupOtpCode(e.target.value)}
              />
              <input
                type="password"
                placeholder="Set your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              {error && <p style={{ color: '#F87171', fontSize: '14px' }}>{error}</p>}

              <button onClick={handleSignupVerify} disabled={loading} style={{ width: '100%', marginTop: '6px' }}>
                {loading ? 'Creating account...' : 'Verify & Create Account'}
              </button>

              <p
                className="auth-link"
                onClick={() => { setView('signup'); setError(''); setMessage('') }}
              >
                Back
              </p>
            </>
          )}

          {view === 'reset' && (
            <>
              <h2 style={{ marginBottom: '8px' }}>Enter Reset Code</h2>
              {message && <p style={{ color: '#4ADE80', fontSize: '13px', marginBottom: '12px' }}>{message}</p>}

              <input
                type="text"
                placeholder="6-digit code"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
              />
              <input
                type="password"
                placeholder="New password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />

              {error && <p style={{ color: '#F87171', fontSize: '14px' }}>{error}</p>}

              <button onClick={handleResetPassword} disabled={loading} style={{ width: '100%', marginTop: '6px' }}>
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>

              <p
                className="auth-link"
                onClick={() => { setView('login'); setError(''); setMessage('') }}
              >
                Back to login
              </p>
            </>
          )}
        </div>
      </div>

      <footer className="app-footer">
        <span>FairFare</span>
        <div className="footer-links">
          <button type="button" className="btn-link" onClick={onOpenPrivacy}>
            Privacy Policy
          </button>
          <button type="button" className="btn-link" onClick={onOpenTerms}>
            Terms &amp; Conditions
          </button>
        </div>
      </footer>
    </div>
  )
}

export default Auth
