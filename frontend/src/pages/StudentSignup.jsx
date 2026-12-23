import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import StudentFields, { Field } from '../components/StudentFields'
import axiosInstance from '../utils/axiosInstance'
import { toFormValues, toProfileRequest } from '../utils/studentProfile'

const StudentSignup = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [profile, setProfile] = useState(() => toFormValues())
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [sampleOnly, setSampleOnly] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password !== confirm) {
      setError('The two passwords do not match.')
      return
    }
    setSaving(true)
    try {
      const response = await axiosInstance.post('/api/auth/register', {
        email,
        password,
        profile: toProfileRequest(profile),
      })
      const { isSample, ...user } = response.data
      localStorage.setItem('user', JSON.stringify(user))
      localStorage.setItem('token', user.token)
      localStorage.setItem('role', user.role)
      if (isSample) setSampleOnly(true)
      else navigate('/student/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Your account could not be created. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (sampleOnly) {
    return (
      <div className="page-container">
        <div className="center-card" style={{ maxWidth: '560px' }}>
          <h1>Sample account created</h1>
          <p>
            The server is offline, so this account exists only in this browser. Your password was not saved. To log in
            again here, use the password <strong>demo-only</strong>.
          </p>
          <p>Please sign up again when the server is back.</p>
          <Link className="dash-button" style={{ display: 'inline-block' }} to="/student/dashboard">
            Go to dashboard
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <div className="center-card" style={{ maxWidth: '760px' }}>
        <h1>Create your student account</h1>
        <p>Recruiters see these details when you apply for a job.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <Field label="Email" type="email" required maxLength={150} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <span className="form-gap" />
            <Field label="Password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" hint="At least 8 characters." value={password} onChange={(e) => setPassword(e.target.value)} />
            <Field label="Confirm password" type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </div>
          <StudentFields values={profile} onChange={(name, value) => setProfile((prev) => ({ ...prev, [name]: value }))} />
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions">
            <button type="submit" disabled={saving}>{saving ? 'Creating account…' : 'Create account'}</button>
            <Link to="/login/student">I already have an account</Link>
          </div>
        </form>
      </div>
    </div>
  )
}

export default StudentSignup
