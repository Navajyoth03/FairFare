import { useState } from 'react'

function Auth({ onLoginSuccess }) {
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
    <div style={{
      minHeight: '100vh',
      background: '#0F1420',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '24px'
    }}>
      <div style={{ width: '100%', maxWidth: '360px' }}>
        <h1 style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontWeight: 700,
          fontSize: '36px',
          color: '#F5F7FA',
          marginBottom: '4px'
        }}>
          Fair<span style={{ color: '#2DD4CF' }}>Fare</span>
        </h1>
        <p style={{ color: '#8B93A7', marginBottom: '32px', fontSize: '15px' }}>
          Compare rides. Ride smart.
        </p>

        {view === 'login' && (
          <>
            <h2 style={{ color: '#F5F7FA', marginBottom: '16px' }}>Welcome Back</h2>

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

            {error && <p style={{ color: '#F87171', fontSize: '14px' }}>{error}</p>}

            <button onClick={handleSubmit} disabled={loading} style={{ width: '100%', marginTop: '8px' }}>
              {loading ? 'Please wait...' : 'Log In'}
            </button>

            {view === 'login' && (
              <p
                onClick={() => { setView('forgot'); setError(''); setMessage('') }}
                style={{ cursor: 'pointer', textAlign: 'center', color: '#8B93A7', marginTop: '14px', fontSize: '13px' }}
              >
                Forgot password?
              </p>
            )}

            <p
              onClick={() => { setView('signup'); setError(''); setMessage('') }}
              style={{ cursor: 'pointer', textAlign: 'center', color: '#8B93A7', marginTop: '10px', fontSize: '14px' }}
            >
              Don't have an account? <span style={{ color: '#2DD4CF', fontWeight: 600 }}>Sign up</span>
            </p>
          </>
        )}

        {view === 'forgot' && (
          <>
            <h2 style={{ color: '#F5F7FA', marginBottom: '8px' }}>Reset Password</h2>
            <p style={{ color: '#8B93A7', fontSize: '14px', marginBottom: '16px' }}>
              Enter your email and we'll send you a reset code.
            </p>

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            {error && <p style={{ color: '#F87171', fontSize: '14px' }}>{error}</p>}

            <button onClick={handleForgotPassword} disabled={loading} style={{ width: '100%', marginTop: '8px' }}>
              {loading ? 'Sending...' : 'Send Reset Code'}
            </button>

            <p
              onClick={() => { setView('login'); setError(''); setMessage('') }}
              style={{ cursor: 'pointer', textAlign: 'center', color: '#2DD4CF', marginTop: '14px', fontSize: '14px', fontWeight: 600 }}
            >
              Back to login
            </p>
          </>
        )}

        {view === 'signup' && (
          <>
            <h2 style={{ color: '#F5F7FA', marginBottom: '8px' }}>Create Account</h2>
            <p style={{ color: '#8B93A7', fontSize: '14px', marginBottom: '16px' }}>
              Enter your email to get started. We'll send a verification code.
            </p>

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            {error && <p style={{ color: '#F87171', fontSize: '14px' }}>{error}</p>}

            <button onClick={handleSignupRequestOtp} disabled={loading} style={{ width: '100%', marginTop: '8px' }}>
              {loading ? 'Sending...' : 'Send Verification Code'}
            </button>

            <p
              onClick={() => { setView('login'); setError(''); setMessage('') }}
              style={{ cursor: 'pointer', textAlign: 'center', color: '#8B93A7', marginTop: '14px', fontSize: '13px' }}
            >
              Already have an account? <span style={{ color: '#2DD4CF', fontWeight: 600 }}>Log in</span>
            </p>
          </>
        )}

        {view === 'signup-verify' && (
          <>
            <h2 style={{ color: '#F5F7FA', marginBottom: '8px' }}>Verify Your Email</h2>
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

            <button onClick={handleSignupVerify} disabled={loading} style={{ width: '100%', marginTop: '8px' }}>
              {loading ? 'Creating account...' : 'Verify & Create Account'}
            </button>

            <p
              onClick={() => { setView('signup'); setError(''); setMessage('') }}
              style={{ cursor: 'pointer', textAlign: 'center', color: '#8B93A7', marginTop: '14px', fontSize: '13px' }}
            >
              Back
            </p>
          </>
        )}

        {view === 'reset' && (
          <>
            <h2 style={{ color: '#F5F7FA', marginBottom: '8px' }}>Enter Reset Code</h2>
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

            <button onClick={handleResetPassword} disabled={loading} style={{ width: '100%', marginTop: '8px' }}>
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>

            <p
              onClick={() => { setView('login'); setError(''); setMessage('') }}
              style={{ cursor: 'pointer', textAlign: 'center', color: '#8B93A7', marginTop: '14px', fontSize: '13px' }}
            >
              Back to login
            </p>
          </>
        )}
      </div>
    </div>
  )
}

export default Auth