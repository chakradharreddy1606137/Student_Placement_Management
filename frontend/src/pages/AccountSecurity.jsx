import { useState } from 'react'
import { DashboardLayout, Panel } from '../components/Dashboard'
import { CodeField, Field, FormError } from '../components/StudentFields'
import { TicketSetup } from '../components/TicketCheck'
import axiosInstance, { isDemoMode } from '../utils/axiosInstance'
import { errorText, saveSession } from '../utils/session'
import { startTwoStep } from '../utils/twoStep'
import useDashboardData from '../utils/useDashboardData'

const URLS = ['/api/account/security']
const NO_URLS = []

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

/** Every login needs the second step, so it can be moved to another phone but not switched off. */
const TwoStepPanel = ({ status, reload }) => {
  const { error, busy, run } = useAction()
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [unlinked, setUnlinked] = useState(!status.twoStep)
  const [setup, setSetup] = useState(null)

  const link = (e) => {
    e.preventDefault()
    run(async () => {
      if (!unlinked) {
        await axiosInstance.post('/api/account/two-step/stop', { password, code })
        setUnlinked(true)
      }
      setSetup(await startTwoStep({ password }))
      setPassword('')
      setCode('')
    })
  }

  if (setup) {
    return (
      <Panel title="2-step verification">
        <TicketSetup setup={setup} onDone={reload} onCancel={() => setSetup(null)} />
      </Panel>
    )
  }
  return (
    <Panel
      title={unlinked ? 'Link your phone' : '2-step verification is on'}
      note={
        unlinked
          ? 'No phone is linked. You need one to log in the next time.'
          : `Every login asks for a code from your phone. Recovery codes left: ${status.recoveryCodesLeft}. New phone? Move it here, which also gives you 8 new recovery codes.`
      }
    >
      <form className="form-stack" onSubmit={link}>
        <Field label="Your password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {!unlinked && <CodeField label="Code from the old phone, or a recovery code" inputMode="text" value={code} onChange={setCode} />}
        <FormError>{error}</FormError>
        <div className="form-actions">
          <button type="submit" disabled={busy}>{unlinked ? 'Link my phone' : 'Move to a new phone'}</button>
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
