import { useState } from 'react'
import LoginForm from './LoginForm'

const ROLES = ['Student', 'Company']

/** The login on the opening page: students and companies share one box. */
export default function LoginBox() {
  const [role, setRole] = useState(ROLES[0])
  return (
    <section className="ticket login-box" aria-label="Log in">
      <div className="login-roles" role="group" aria-label="Who is logging in">
        {ROLES.map((r) => (
          <button key={r} type="button" aria-pressed={r === role} onClick={() => setRole(r)}>{r}</button>
        ))}
      </div>
      <LoginForm key={role} role={role} short />
    </section>
  )
}
