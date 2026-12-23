import { useState } from 'react'
import qrcode from 'qrcode-generator'
import axiosInstance from '../utils/axiosInstance'
import { errorText } from '../utils/session'
import { CodeField, FormError } from './StudentFields'

const qrImage = (text) => {
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  return qr.createDataURL(5, 20)
}

/** Six flaps like on a station board. One real input lies over them, so typing, pasting and autofill all work. */
export function CodeTiles({ label, value, onChange, disabled }) {
  return (
    <label className="code-tiles">
      <span>{label}</span>
      <span className="code-tiles-row">
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          title="6 digits"
          required
          autoFocus
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
        />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <b key={`${i}${value[i] || ''}`} aria-hidden="true" className={i === value.length ? 'is-next' : value[i] ? 'is-set' : undefined}>
            {value[i] || ''}
          </b>
        ))}
      </span>
    </label>
  )
}

/** Second step of a login: the code from the phone, or a recovery code. `onCheck` gets the code and may throw. */
export default function TicketCheck({ sampleCode, onCheck, onCancel }) {
  const [code, setCode] = useState('')
  const [recovery, setRecovery] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const check = async (entered) => {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await onCheck(entered)
    } catch (err) {
      setError(errorText(err, sampleCode ? err.message : 'The code could not be checked. Please try again.'))
      setCode('')
      setBusy(false)
    }
  }
  const change = (next) => {
    setCode(next)
    if (next.length === 6) check(next)
  }

  return (
    <form className="ticket-body" onSubmit={(e) => { e.preventDefault(); check(code) }}>
      <div>
        <h2>Ticket check</h2>
        <p>
          {recovery
            ? 'Type one of the recovery codes you saved. Each works once.'
            : 'Your password is right. Now open the authenticator app on your phone and type the 6 digits.'}
        </p>
      </div>
      {sampleCode && (
        <p className="ticket-sample">
          This is a sample account, so the code is not secret. Type <strong>{sampleCode}</strong>. A real login needs the code from your own phone.
        </p>
      )}
      {recovery ? (
        <CodeField label="Recovery code" inputMode="text" autoFocus value={code} onChange={setCode} />
      ) : (
        <CodeTiles label="Code from your phone" value={code} onChange={change} disabled={busy} />
      )}
      {error && <p className="ticket-error" role="alert">{error}</p>}
      <button type="submit" disabled={busy}>{busy ? 'Checking…' : 'Check my ticket'}</button>
      <div className="ticket-options">
        {!sampleCode && (
          <button type="button" className="ticket-link" onClick={() => { setRecovery(!recovery); setCode(''); setError('') }}>
            {recovery ? 'Use the app instead' : 'I do not have my phone'}
          </button>
        )}
        <button type="button" className="ticket-link" onClick={onCancel}>Start again</button>
      </div>
    </form>
  )
}

/** Links an authenticator app to the account, then shows the recovery codes once. `setup` comes from startTwoStep. */
export function TicketSetup({ setup, pass, onDone, onCancel }) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(null)

  const finish = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      setReady((await axiosInstance.post('/api/account/two-step/finish', { code }, { setupPass: pass })).data)
    } catch (err) {
      setError(errorText(err, 'The code could not be checked. Please try again.'))
      setCode('')
    } finally {
      setBusy(false)
    }
  }

  if (ready) {
    return (
      <div className="form-stack">
        <h2>Save your recovery codes</h2>
        <p>If you lose your phone, each of these logs you in once. They are never shown again.</p>
        <ul className="recovery-codes">
          {ready.recoveryCodes.map((c) => <li key={c}>{c}</li>)}
        </ul>
        <button type="button" onClick={() => onDone(ready.login)}>I saved them, continue</button>
      </div>
    )
  }
  return (
    <form className="form-stack" onSubmit={finish}>
      <div>
        <h2>Link your phone</h2>
        <p>Every login needs your password and your phone. Scan this with Google Authenticator, Microsoft Authenticator or a similar app.</p>
      </div>
      <img className="qr-code" src={qrImage(setup.uri)} alt="QR code for your authenticator app" />
      <p>
        On your phone right now? Type this key into the app: <code>{setup.secret.match(/.{4}/g).join(' ')}</code>
      </p>
      <CodeTiles label="Code shown in the app" value={code} onChange={setCode} disabled={busy} />
      <FormError>{error}</FormError>
      <button type="submit" disabled={busy}>{busy ? 'Checking…' : 'Link my phone'}</button>
      <button type="button" className="ticket-link" onClick={onCancel}>Cancel</button>
    </form>
  )
}
