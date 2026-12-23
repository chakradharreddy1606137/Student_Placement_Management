import ControlScene from '../components/ControlScene'
import HallScene from '../components/HallScene'
import Inside3D from '../components/Inside3D'
import LoginForm from '../components/LoginForm'
import StationScene from '../components/StationScene'

const PLATFORMS = {
  Student: { platform: 1, side: 'student', name: 'Student login', welcome: 'Your board is waiting.' },
  Company: { platform: 2, side: 'company', name: 'Company login', welcome: 'Meet the students who fit your jobs.' },
  Admin: { platform: 3, side: 'admin', name: 'Placement office login', welcome: 'The whole season in one place.' },
}

function Login({ role }) {
  const { platform, side, name, welcome } = PLATFORMS[role] || PLATFORMS.Student

  return (
    <div className={`station station-login is-${side}`}>
      <Inside3D
        kind={side}
        title={260}
        view="login"
        flat={side === 'company' ? <HallScene /> : side === 'admin' ? <ControlScene /> : <StationScene platform={platform} />}
      />
      <main className="ticket">
        <div className="ticket-sign">
          <span className="ticket-number" aria-hidden="true">{platform}</span>
          <div>
            <h1>{name}</h1>
            <p>{welcome}</p>
          </div>
        </div>

        <LoginForm role={role} />
      </main>
    </div>
  )
}

export default Login
