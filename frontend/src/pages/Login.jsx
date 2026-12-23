import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CodeField } from '../components/StudentFields'
import axiosInstance from '../utils/axiosInstance'

function Login({ role }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [needsCode, setNeedsCode] = useState(false)
  const [code, setCode] = useState('')
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const trimmedEmail = email.trim()
    const trimmedPassword = password.trim()

    if (!trimmedEmail) {
      setError('Email address is required.')
      setLoading(false)
      return
    }
    if (!trimmedPassword) {
      setError('Password is required.')
      setLoading(false)
      return
    }

    try {
      const response = await axiosInstance.post('/api/auth/login', {
        email: trimmedEmail,
        password: trimmedPassword,
        requestedRole: role,
        code: needsCode ? code : undefined,
      })

      if (response.data.twoStepRequired) {
        setNeedsCode(true)
        return
      }

      const user = response.data

      // Strictly validate role match if role prop is passed
      if (role && user.role.toUpperCase() !== role.toUpperCase()) {
        setError(`Access Denied: This portal is strictly restricted to ${role} accounts only. Your account role is ${user.role}.`)
        setLoading(false)
        return
      }

      // Save user session in localStorage
      localStorage.setItem('user', JSON.stringify(user))
      if (user.token) {
        localStorage.setItem('token', user.token)
      }
      if (user.role) {
        localStorage.setItem('role', user.role)
      }

      // Redirect based on role
      const userRole = user.role.toUpperCase()
      if (userRole === 'STUDENT') {
        navigate('/student/dashboard')
      } else if (userRole === 'COMPANY') {
        navigate('/company/dashboard')
      } else if (userRole === 'ADMIN') {
        navigate('/admin/dashboard')
      } else {
        navigate('/')
      }
    } catch (err) {
      const message = err.response?.data?.message || err.response?.data?.error
      if (message) {
        setError(message)
      } else {
        setError('Invalid email or password. Access is restricted to authorized accounts only.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        padding: '20px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '12px',
          padding: '36px 32px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <h1
            style={{
              margin: '0 0 8px 0',
              fontSize: '26px',
              fontWeight: '700',
              color: '#f8fafc',
            }}
          >
            {role ? `${role} Login` : 'Welcome Back'}
          </h1>
          <p style={{ margin: 0, fontSize: '14px', color: '#94a3b8' }}>
            Please enter your credentials to sign in
          </p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid #ef4444',
              color: '#fca5a5',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '14px',
              marginBottom: '20px',
              textAlign: 'center',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '18px' }}>
            <label
              style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '13px',
                fontWeight: '600',
                color: '#cbd5e1',
              }}
            >
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setNeedsCode(false) }}
              placeholder="e.g. user@example.com"
              required
              style={{
                width: '100%',
                padding: '12px 14px',
                backgroundColor: '#0f172a',
                border: '1px solid #475569',
                borderRadius: '8px',
                color: '#f8fafc',
                fontSize: '14px',
                outline: 'none',
                transition: 'border-color 0.2s',
              }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label
              style={{
                display: 'block',
                marginBottom: '6px',
                fontSize: '13px',
                fontWeight: '600',
                color: '#cbd5e1',
              }}
            >
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setNeedsCode(false) }}
              placeholder="Enter your password"
              required
              style={{
                width: '100%',
                padding: '12px 14px',
                backgroundColor: '#0f172a',
                border: '1px solid #475569',
                borderRadius: '8px',
                color: '#f8fafc',
                fontSize: '14px',
                outline: 'none',
                transition: 'border-color 0.2s',
              }}
            />
          </div>

          {needsCode && (
            <div style={{ marginBottom: '24px' }}>
              <CodeField
                label="Code from your authenticator app, or a recovery code"
                inputMode="text"
                value={code}
                onChange={setCode}
                autoFocus
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#3b82f6',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '15px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.7 : 1,
              transition: 'background-color 0.2s, transform 0.1s',
            }}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', margin: '20px 0 0' }}>
          <Link to="/forgot-password">Forgot your password?</Link>
        </p>

        {role === 'Student' && (
          <p style={{ textAlign: 'center', margin: '20px 0 0' }}>
            New here? <Link to="/signup">Create a student account</Link>
          </p>
        )}

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <Link
            to="/"
            style={{
              color: '#94a3b8',
              textDecoration: 'none',
              fontSize: '14px',
              transition: 'color 0.2s',
            }}
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Login
