import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthCard from '../components/AuthCard'
import { CodeField, Field, FormError } from '../components/StudentFields'
import axiosInstance from '../utils/axiosInstance'
import { errorText } from '../utils/session'

const ForgotPassword = () => {
  const [step, setStep] = useState('email') // email, code or done
  const [email, setEmail] = useState('')
  const [requestId, setRequestId] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (action) => {
    setError('')
    setBusy(true)
    try {
      await action()
    } catch (err) {
      setError(errorText(err, 'That did not work. Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  const sendCode = () =>
    run(async () => {
      const { data } = await axiosInstance.post('/api/auth/forgot-password', { email })
      setRequestId(data.requestId)
      setCode('')
      setStep('code')
    })

  const save = () => {
    if (password !== confirm) {
      setError('The two passwords do not match.')
      return
    }
    run(async () => {
      await axiosInstance.post('/api/auth/reset-password', { requestId, code, newPassword: password })
      setStep('done')
    })
  }

  if (step === 'done') {
    return (
      <AuthCard title="Password changed" intro="All devices were logged out. Log in with your new password.">
        <Link className="dash-button" style={{ display: 'inline-block' }} to="/">
          Go to login
        </Link>
      </AuthCard>
    )
  }

  if (step === 'email') {
    return (
      <AuthCard title="Reset your password" intro="Enter your account email and we will send you a code.">
        <form onSubmit={(e) => { e.preventDefault(); sendCode() }}>
          <Field label="Email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <FormError>{error}</FormError>
          <div className="form-actions">
            <button type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send code'}</button>
            <Link to="/">Back to home</Link>
          </div>
        </form>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Choose a new password" intro={`If ${email} has an account, a code is on its way. It works for 10 minutes. Check your spam folder too.`}>
      <form className="form-stack" onSubmit={(e) => { e.preventDefault(); save() }}>
        <CodeField value={code} onChange={setCode} autoFocus />
        <Field label="New password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" hint="At least 8 characters." value={password} onChange={(e) => setPassword(e.target.value)} />
        <Field label="Confirm new password" type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <FormError>{error}</FormError>
        <div className="form-actions">
          <button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button>
          <button type="button" className="dash-logout" disabled={busy} onClick={sendCode}>Send a new code</button>
        </div>
      </form>
    </AuthCard>
  )
}

export default ForgotPassword
