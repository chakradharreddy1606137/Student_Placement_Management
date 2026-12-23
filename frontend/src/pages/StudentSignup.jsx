import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthCard from '../components/AuthCard'
import StudentFields, { CodeField, Field, FormError } from '../components/StudentFields'
import axiosInstance from '../utils/axiosInstance'
import { errorText, saveSession } from '../utils/session'
import { toFormValues, toProfileRequest } from '../utils/studentProfile'

const StudentSignup = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [profile, setProfile] = useState(() => toFormValues())
  const [requestId, setRequestId] = useState('') // set while waiting for the emailed code
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [sampleOnly, setSampleOnly] = useState(false)

  const run = async (action) => {
    setError('')
    setSaving(true)
    try {
      await action()
    } catch (err) {
      setError(errorText(err, 'Your account could not be created. Please try again.'))
    } finally {
      setSaving(false)
    }
  }

  const signUp = async () => {
    const { data } = await axiosInstance.post('/api/auth/register', {
      email,
      password,
      profile: toProfileRequest(profile),
    })
    if (data.requestId) {
      setRequestId(data.requestId)
      setCode('')
      return
    }
    const { isSample, ...user } = data
    saveSession(user)
    if (isSample) setSampleOnly(true)
    else navigate('/student/dashboard')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (password !== confirm) {
      setError('The two passwords do not match.')
      return
    }
    run(signUp)
  }

  const handleCode = (e) => {
    e.preventDefault()
    run(async () => {
      const { data } = await axiosInstance.post('/api/auth/register/confirm', { requestId, code })
      saveSession(data)
      navigate('/student/dashboard')
    })
  }

  if (sampleOnly) {
    return (
      <AuthCard title="Sample account created">
        <p>
          The server is offline, so this account exists only in this browser. Your password was not saved. To log in
          again here, use the password <strong>demo-only</strong>.
        </p>
        <p>Please sign up again when the server is back.</p>
        <Link className="dash-button" style={{ display: 'inline-block' }} to="/student/dashboard">
          Go to dashboard
        </Link>
      </AuthCard>
    )
  }

  if (requestId) {
    return (
      <AuthCard title="Confirm your email" intro={`We sent a code to ${email}. It works for 10 minutes. Check your spam folder too.`}>
        <form onSubmit={handleCode}>
          <CodeField value={code} onChange={setCode} autoFocus />
          <FormError>{error}</FormError>
          <div className="form-actions">
            <button type="submit" disabled={saving}>{saving ? 'Checking…' : 'Confirm'}</button>
            <button type="button" className="dash-logout" disabled={saving} onClick={() => run(signUp)}>
              Send a new code
            </button>
            <button type="button" className="dash-logout" disabled={saving} onClick={() => { setRequestId(''); setError('') }}>
              Change details
            </button>
          </div>
        </form>
      </AuthCard>
    )
  }

  return (
    <AuthCard wide title="Create your student account" intro="Recruiters see these details when you apply for a job.">
      <form onSubmit={handleSubmit}>
        <div className="form-grid">
          <Field label="Email" type="email" required maxLength={150} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <span className="form-gap" />
          <Field label="Password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" hint="At least 8 characters." value={password} onChange={(e) => setPassword(e.target.value)} />
          <Field label="Confirm password" type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        <StudentFields values={profile} onChange={(name, value) => setProfile((prev) => ({ ...prev, [name]: value }))} />
        <FormError>{error}</FormError>
        <div className="form-actions">
          <button type="submit" disabled={saving}>{saving ? 'Creating account…' : 'Create account'}</button>
          <Link to="/login/student">I already have an account</Link>
        </div>
      </form>
    </AuthCard>
  )
}

export default StudentSignup
