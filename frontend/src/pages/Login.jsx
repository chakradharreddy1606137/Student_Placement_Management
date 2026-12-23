import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CodeField, Field } from '../components/StudentFields'
import axiosInstance from '../utils/axiosInstance'

const PLATFORMS = {
  Student: { platform: 1, name: 'Student login', welcome: 'Your board is waiting.' },
  Company: { platform: 2, name: 'Company login', welcome: 'Meet the students who fit your jobs.' },
  Admin: { platform: 3, name: 'Placement office login', welcome: 'The whole season in one place.' },
}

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

  const { platform, name, welcome } = PLATFORMS[role] || PLATFORMS.Student

  return (
    <div className="station station-login">
      <main className="ticket">
        <div className="ticket-sign">
          <span className="ticket-number" aria-hidden="true">{platform}</span>
          <div>
            <h1>{name}</h1>
            <p>{welcome}</p>
          </div>
        </div>

        <form className="ticket-body" onSubmit={handleLogin}>
          {error && (
            <p className="ticket-error" role="alert">
              {error}
            </p>
          )}
          <Field
            label="Email address"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => { setEmail(e.target.value); setNeedsCode(false) }}
          />
          <Field
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => { setPassword(e.target.value); setNeedsCode(false) }}
          />
          {needsCode && (
            <CodeField
              label="Code from your authenticator app, or a recovery code"
              inputMode="text"
              value={code}
              onChange={setCode}
              autoFocus
            />
          )}
          <button type="submit" disabled={loading}>
            {loading ? 'Logging in…' : 'Log in'}
          </button>
          <Link to="/forgot-password">Forgot your password?</Link>
        </form>

        <div className="ticket-stub">
          {role === 'Student' && (
            <p>
              New here? <Link to="/signup">Create a student account</Link>
            </p>
          )}
          <Link to="/">Back to the departure board</Link>
        </div>
      </main>
    </div>
  )
}

export default Login
