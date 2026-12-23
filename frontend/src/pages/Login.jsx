import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ControlScene from '../components/ControlScene'
import HallScene from '../components/HallScene'
import StationScene from '../components/StationScene'
import { Field } from '../components/StudentFields'
import TicketCheck, { TicketSetup } from '../components/TicketCheck'
import axiosInstance from '../utils/axiosInstance'
import { SAMPLE_CODE, SAMPLE_SESSIONS } from '../utils/mockData'
import { errorText, saveSession } from '../utils/session'
import { startTwoStep } from '../utils/twoStep'

const PLATFORMS = {
  Student: { platform: 1, side: 'student', name: 'Student login', welcome: 'Your board is waiting.' },
  Company: { platform: 2, side: 'company', name: 'Company login', welcome: 'Meet the students who fit your jobs.' },
  Admin: { platform: 3, side: 'admin', name: 'Placement office login', welcome: 'The whole season in one place.' },
}

/** Step 1 is the password, step 2 a code from the phone. The first login links the phone. */
function Login({ role }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [second, setSecond] = useState(null) // { sampleCode, sample } to check a code, { setup, pass } to link a phone
  const [checked, setChecked] = useState(false)
  const navigate = useNavigate()

  const wrongPortal = (account) =>
    role && account.role.toUpperCase() !== role.toUpperCase()
      ? `This is the ${role} login, but your account is a ${account.role.toLowerCase()} account.`
      : null

  const send = async (code) =>
    (await axiosInstance.post('/api/auth/login', { email: email.trim(), password, requestedRole: role, code })).data

  const enter = async (user) => {
    saveSession(user)
    setChecked(true)
    await new Promise((resolve) => setTimeout(resolve, 700)) // time to see the stamp
    navigate(`/${user.role.toLowerCase()}/dashboard`)
  }

  const startAgain = () => {
    setSecond(null)
    setPassword('')
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await send()
      if (data.twoStepRequired) {
        setSecond({ sampleCode: data.sampleCode })
      } else if (data.twoStepSetup) {
        const problem = wrongPortal(data)
        if (problem) setError(problem)
        else setSecond({ pass: data.token, setup: await startTwoStep({ pass: data.token }) })
      }
    } catch (err) {
      setError(errorText(err, 'You could not be logged in. Please try again.'))
    } finally {
      setLoading(false)
    }
  }

  const handleCode = async (code) => {
    if (second.sample) {
      if (code !== SAMPLE_CODE) throw new Error(`That code is wrong. The sample code is ${SAMPLE_CODE}.`)
      await enter(second.sample)
      return
    }
    const user = await send(code)
    const problem = wrongPortal(user)
    if (problem) {
      setError(problem)
      startAgain()
      return
    }
    await enter(user)
  }

  const { platform, side, name, welcome } = PLATFORMS[role] || PLATFORMS.Student

  return (
    <div className={`station station-login is-${side}`}>
      {side === 'company' ? <HallScene /> : side === 'admin' ? <ControlScene /> : <StationScene platform={platform} />}
      <main className="ticket">
        <div className="ticket-sign">
          <span className="ticket-number" aria-hidden="true">{platform}</span>
          <div>
            <h1>{name}</h1>
            <p>{welcome}</p>
          </div>
        </div>

        <ol className="ticket-steps">
          <li className={second ? 'is-done' : 'is-now'}>Password</li>
          <li className={checked ? 'is-done' : second ? 'is-now' : undefined}>Phone code</li>
        </ol>

        {checked && <p className="ticket-stamp" role="status">Checked. Welcome aboard.</p>}
        {!checked && second?.setup && (
          <div className="ticket-body">
            <TicketSetup setup={second.setup} pass={second.pass} onDone={enter} onCancel={startAgain} />
          </div>
        )}
        {!checked && second && !second.setup && (
          <TicketCheck sampleCode={second.sampleCode} onCheck={handleCode} onCancel={startAgain} />
        )}
        {!second && <form className="ticket-body" onSubmit={handleLogin}>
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
            onChange={(e) => setEmail(e.target.value)}
          />
          <Field
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Checking…' : 'Next: phone code'}
          </button>
          <Link to="/forgot-password">Forgot your password?</Link>
        </form>}

        <div className="ticket-stub">
          {role === 'Student' && (
            <p>
              New here? <Link to="/signup">Create a student account</Link>
            </p>
          )}
          {!second && (
            <button
              type="button"
              className="ticket-link"
              onClick={() => { setError(''); setSecond({ sampleCode: SAMPLE_CODE, sample: SAMPLE_SESSIONS[role] || SAMPLE_SESSIONS.Student }) }}
            >
              Just looking? Try a sample account
            </button>
          )}
          <Link to="/">Back to the departure board</Link>
        </div>
      </main>
    </div>
  )
}

export default Login
