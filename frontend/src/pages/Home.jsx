import { Link } from 'react-router-dom'
import LoginBox from '../components/LoginBox'
import Station3D from '../components/Station3D'

/** The opening page: the station and the login. Skills and the job board wait inside the student portal. */
function Home() {
  return (
    <div className="station">
      <header className="station-bar">
        <span className="station-name">Platform 1</span>
      </header>

      <main className="station-hero is-3d">
        <Station3D />
        <div className="station-intro">
          <h1>Is your placement confirmed, RAC or waitlisted?</h1>
          <p>Log in and see which campus jobs you can board today.</p>
        </div>
        <LoginBox />
        <p className="train-note">Example companies and vacancies, not real openings</p>
      </main>

      <footer className="station-foot">
        <span>This 3D station was made with the help of AI.</span>
        <Link to="/login/admin">Placement office login</Link>
      </footer>
    </div>
  )
}

export default Home
