import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DepartureBoard, { NextStop } from '../components/DepartureBoard'
import Station3D from '../components/Station3D'
import { SideTracks } from '../components/StationScene'
import SkillPicker from '../components/SkillPicker'
import { SAMPLE_JOBS, SAMPLE_SKILLS, SAMPLE_STUDENT_SESSION } from '../utils/mockData'
import { isOpen } from '../utils/placement'
import { nextStops, ticketStatus } from '../utils/board'
import { saveSession } from '../utils/session'

const START = SAMPLE_SKILLS.filter((s) => ['SQL', 'Data Structures', 'Networking', 'Linux'].includes(s.name)).map((s) => s.id)

// Each of these opens sample jobs for the skills above; src/three/luggage.js draws a different bag for each
const SUITCASES = ['Python', 'C', 'Java', 'C++', 'JavaScript', 'Docker', 'Kubernetes'].map((name) => SAMPLE_SKILLS.find((s) => s.name === name))

const COUNTERS = [
  { platform: 1, title: 'Students', text: 'See your board, apply and track every application.', to: '/login/student' },
  { platform: 2, title: 'Companies', text: 'Post jobs, set the skills you need and shortlist.', to: '/login/company' },
  { platform: 3, title: 'Placement office', text: 'Follow offers, companies and students in one place.', to: '/login/admin' },
]

function Home() {
  const [skillIds, setSkillIds] = useState(() => new Set(START))
  const [cgpa, setCgpa] = useState(8)
  const navigate = useNavigate()

  const toggle = (id) =>
    setSkillIds((prev) => {
      const next = new Set(prev)
      if (!next.delete(id)) next.add(id)
      return next
    })

  const canBoard = SAMPLE_JOBS.filter((job) => isOpen(job) && ticketStatus(job, skillIds, cgpa).kind === 'cnf').length

  const lookAround = () => {
    saveSession(SAMPLE_STUDENT_SESSION)
    navigate('/student/dashboard')
  }

  return (
    <div className="station">
      <header className="station-bar">
        <span className="station-name">Platform 1</span>
        <nav aria-label="Log in">
          <Link to="/login/student">Student login</Link>
          <Link to="/login/company">Company login</Link>
        </nav>
      </header>

      <main>
        <div className="station-hero is-3d">
          <Station3D jobs={canBoard} skills={SUITCASES} packed={skillIds} onToggle={toggle} advice={nextStops(SAMPLE_JOBS, skillIds, cgpa)[0]} />
          <div className="station-intro">
            <h1>Is your placement confirmed, RAC or waitlisted?</h1>
            <p>Pick what you know. The board shows which campus jobs you can board today, and the one skill to learn next.</p>
            <div className="station-actions">
              <Link className="station-button" to="/signup">Create a student account</Link>
              <button type="button" className="station-plain" onClick={lookAround}>Look around as a sample student</button>
            </div>
          </div>
        </div>
        <div className="track-area">
          <SideTracks />
          <div className="station-main">
          <div className="station-controls">
            <SkillPicker legend="Your skills" skills={SAMPLE_SKILLS} selected={skillIds} onToggle={toggle} />
            <label className="cgpa-slider">
              <span>
                CGPA <output>{cgpa.toFixed(1)}</output>
              </span>
              <input type="range" min={5} max={10} step={0.1} value={cgpa} onChange={(e) => setCgpa(Number(e.target.value))} />
            </label>
          </div>

          <NextStop jobs={SAMPLE_JOBS} skillIds={skillIds} cgpa={cgpa} onTry={toggle} />
          <DepartureBoard jobs={SAMPLE_JOBS} skillIds={skillIds} cgpa={cgpa} />
          <p className="station-small">These are sample jobs. Your college&apos;s own jobs appear after you log in.</p>

          <h2 className="station-heading">Choose your platform</h2>
          <div className="counters">
            {COUNTERS.map((c) => (
              <Link key={c.to} className="counter" to={c.to}>
                <span className="counter-number" aria-hidden="true">{c.platform}</span>
                <span>
                  <strong>{c.title}</strong>
                  <span>{c.text}</span>
                </span>
              </Link>
            ))}
          </div>
          <p className="station-small">The 3D station on this page was made with the help of AI and is drawn live in your browser.</p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Home
