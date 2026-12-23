import { useState } from 'react'
import qrcode from 'qrcode-generator'
import { DashboardLayout, Panel } from '../components/Dashboard'
import { CodeField, Field, FormError } from '../components/StudentFields'
import axiosInstance, { isDemoMode } from '../utils/axiosInstance'
import { errorText, saveSession } from '../utils/session'
import useDashboardData from '../utils/useDashboardData'

const URLS = ['/api/account/security']
const NO_URLS = []

const qrImage = (text) => {
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  return qr.createDataURL(5, 20)
}

/** Runs a form action and keeps its error and progress. */
const useAction = () => {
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
  return { error, setError, busy, run }
}

const PasswordPanel = () => {
  const { error, setError, busy, run } = useAction()
  const [values, setValues] = useState({ current: '', next: '', confirm: '' })
  const [done, setDone] = useState(false)
  const bind = (name) => ({
    type: 'password',
    required: true,
    value: values[name],
    onChange: (e) => setValues((prev) => ({ ...prev, [name]: e.target.value })),
  })

  const save = (e) => {
    e.preventDefault()
    setDone(false)
    if (values.next !== values.confirm) {
      setError('The two new passwords do not match.')
      return
    }
    run(async () => {
      const { data } = await axiosInstance.post('/api/account/password', {
        password: values.current,
        newPassword: values.next,
      })
      saveSession({ ...JSON.parse(localStorage.getItem('user')), ...data })
      setValues({ current: '', next: '', confirm: '' })
      setDone(true)
    })
  }

  return (
    <Panel title="Change password" note="Your other devices are logged out.">
      <form className="form-stack" onSubmit={save}>
        <Field label="Current password" autoComplete="current-password" {...bind('current')} />
        <Field label="New password" minLength={8} maxLength={72} autoComplete="new-password" hint="At least 8 characters." {...bind('next')} />
        <Field label="Confirm new password" autoComplete="new-password" {...bind('confirm')} />
        <FormError>{error}</FormError>
        {done && <p className="form-success" role="status">Password changed.</p>}
        <div className="form-actions">
          <button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button>
        </div>
      </form>
    </Panel>
  )
}

const TwoStepPanel = ({ status, reload }) => {
  const { error, busy, run } = useAction()
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [setup, setSetup] = useState(null)
  const [recoveryCodes, setRecoveryCodes] = useState(null)

  const start = (e) => {
    e.preventDefault()
    run(async () => {
      const { data } = await axiosInstance.post('/api/account/two-step/start', { password })
      setSetup(data)
      setPassword('')
    })
  }

  const finish = (e) => {
    e.preventDefault()
    run(async () => {
      const { data } = await axiosInstance.post('/api/account/two-step/finish', { code })
      setRecoveryCodes(data.recoveryCodes)
      setSetup(null)
      setCode('')
    })
  }

  const stop = (e) => {
    e.preventDefault()
    run(async () => {
      await axiosInstance.post('/api/account/two-step/stop', { password, code })
      reload()
    })
  }

  if (recoveryCodes) {
    return (
      <Panel title="Save your recovery codes" note="2-step verification is on. If you lose your phone, each of these codes lets you log in once. They are not shown again.">
        <ul className="recovery-codes">
          {recoveryCodes.map((c) => <li key={c}>{c}</li>)}
        </ul>
        <div className="form-actions">
          <button onClick={reload}>I saved them</button>
        </div>
      </Panel>
    )
  }

  if (setup) {
    return (
      <Panel title="Scan this code" note="Use an authenticator app such as Google Authenticator or Microsoft Authenticator.">
        <img className="qr-code" src={qrImage(setup.uri)} alt="QR code for your authenticator app" />
        <p className="dash-hint">
          Cannot scan it? Type this key into the app: <code>{setup.secret.match(/.{4}/g).join(' ')}</code>
        </p>
        <form className="form-stack" onSubmit={finish}>
          <CodeField label="Code shown in the app" value={code} onChange={setCode} />
          <FormError>{error}</FormError>
          <div className="form-actions">
            <button type="submit" disabled={busy}>{busy ? 'Checking…' : 'Turn on'}</button>
            <button type="button" className="dash-logout" onClick={() => setSetup(null)}>Cancel</button>
          </div>
        </form>
      </Panel>
    )
  }

  return (
    <Panel
      title={`2-step verification is ${status.twoStep ? 'on' : 'off'}`}
      note={
        status.twoStep
          ? `Login asks for a code from your phone. Recovery codes left: ${status.recoveryCodesLeft}.`
          : 'Protect your account with a code from your phone each time you log in.'
      }
    >
      <form className="form-stack" onSubmit={status.twoStep ? stop : start}>
        <Field label="Your password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {status.twoStep && <CodeField label="Code from the app, or a recovery code" inputMode="text" value={code} onChange={setCode} />}
        <FormError>{error}</FormError>
        <div className="form-actions">
          <button type="submit" disabled={busy}>{status.twoStep ? 'Turn off' : 'Set up'}</button>
        </div>
      </form>
    </Panel>
  )
}

const AccountSecurity = () => {
  const sample = isDemoMode()
  const state = useDashboardData(sample ? NO_URLS : URLS)
  const role = JSON.parse(localStorage.getItem('user') || '{}').role?.toLowerCase() || 'student'
  const status = state.data?.[0]

  return (
    <DashboardLayout
      portal={role === 'admin' ? 'Placement office' : role[0].toUpperCase() + role.slice(1)}
      title="Security"
      subtitle="Your password and 2-step verification"
      links={[{ to: `/${role}/dashboard`, label: 'Dashboard' }]}
      state={state}
    >
      {status ? (
        <div className="dash-grid" style={{ marginTop: '24px' }}>
          {status.canChangePassword ? (
            <PasswordPanel />
          ) : (
            <Panel title="Password" note="The password of this built-in account is set in the server settings." />
          )}
          <TwoStepPanel key={String(status.twoStep)} status={status} reload={state.retry} />
        </div>
      ) : (
        <p className="dash-empty">Security settings need the real server, which is offline right now.</p>
      )}
    </DashboardLayout>
  )
}

export default AccountSecurity
