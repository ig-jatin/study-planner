import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Register({ onLogin }) {
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [socialLoading, setSocialLoading] = useState('')
  const [show, setShow] = useState(false)
  const navigate = useNavigate()
  const googleBtnRef = useRef(null)

  useEffect(() => {
    if (!window.google?.accounts?.id) {
      const s = document.createElement('script')
      s.src = 'https://accounts.google.com/gsi/client'
      s.async = true
      s.defer = true
      s.onload = initGoogle
      document.head.appendChild(s)
    } else {
      initGoogle()
    }
  }, [])

  function initGoogle() {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!clientId || !googleBtnRef.current) return
    google.accounts.id.initialize({
      client_id: clientId,
      callback: handleGoogleResponse,
    })
    google.accounts.id.renderButton(googleBtnRef.current, { theme: 'outline', size: 'large', width: 260, text: 'continue_with' })
  }

  async function handleGoogleResponse(response) {
    if (!response.credential) return
    setSocialLoading('google')
    try {
      const res = await fetch('/api/auth/google', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: response.credential }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Google login failed')
      localStorage.setItem('token', data.token)
      onLogin(data.user)
      navigate('/')
    } catch (err) { setError(err.message) } finally { setSocialLoading('') }
  }

  async function handleMicrosoftLogin() {
    setSocialLoading('microsoft')
    try {
      const res = await fetch('/api/auth/microsoft', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: 'placeholder' }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Microsoft login failed')
      localStorage.setItem('token', data.token)
      onLogin(data.user)
      navigate('/')
    } catch (err) { setError(err.message) } finally { setSocialLoading('') }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (password !== confirm) { setError('Passwords do not match'); return }
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, username, password }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Registration failed')
      localStorage.setItem('token', data.token)
      onLogin(data.user)
      navigate('/')
    } catch (err) { setError(err.message) } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-bg"><div className="auth-bg-circle auth-bg-circle-1" /><div className="auth-bg-circle auth-bg-circle-2" /><div className="auth-bg-circle auth-bg-circle-3" /></div>
      <div className="auth-card">
        <div className="auth-card-header">
          <div className="auth-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#6c63ff" strokeWidth="2"><path d="M18 9v3m0 4v.01M5 20h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v11a2 2 0 002 2z" /></svg></div>
          <h2>Create Account</h2>
          <p className="auth-subtitle">Start tracking your semester</p>
        </div>
        {error && <div className="error-banner"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/></svg>{error}</div>}
        <div className="social-buttons">
          <div ref={googleBtnRef} className="google-btn-wrap" />
          <button className="social-btn microsoft" onClick={handleMicrosoftLogin} disabled={!!socialLoading}>
            <svg width="18" height="18" viewBox="0 0 21 21" fill="currentColor"><rect x="1" y="1" width="9" height="9"/><rect x="11" y="1" width="9" height="9"/><rect x="1" y="11" width="9" height="9"/><rect x="11" y="11" width="9" height="9"/></svg>
            {socialLoading === 'microsoft' ? 'Connecting...' : 'Microsoft'}
          </button>
        </div>
        <div className="auth-divider"><span>or continue with email</span></div>
        <form onSubmit={handleSubmit}>
          <div className="input-group"><label>Email</label><div className="input-wrapper"><input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required /></div></div>
          <div className="input-group"><label>Username</label><div className="input-wrapper"><input type="text" placeholder="johndoe" value={username} onChange={e => setUsername(e.target.value)} required /></div></div>
          <div className="input-group"><label>Password</label><div className="input-wrapper"><input type={show ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required /></div></div>
          <div className="input-group"><label>Confirm Password</label><div className="input-wrapper"><input type={show ? 'text' : 'password'} placeholder="••••••••" value={confirm} onChange={e => setConfirm(e.target.value)} required />
            <button type="button" className="password-toggle" onClick={() => setShow(!show)}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{show ? <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22" /> : <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 100 6 3 3 0 000-6z" />}</svg>
            </button>
          </div></div>
          <button className="auth-btn" type="submit" disabled={loading}>{loading ? <span className="btn-loading"><span className="btn-spinner" />Creating...</span> : 'Register'}</button>
        </form>
        <p className="auth-link">Already have an account? <a href="/login">Log in</a></p>
      </div>
    </div>
  )
}
